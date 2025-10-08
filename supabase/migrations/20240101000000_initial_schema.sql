-- Enable necessary extensions
create extension if not exists "uuid-ossp";

-- Create users table
create table users (
  id uuid references auth.users on delete cascade not null primary key,
  email text not null,
  phone text,
  phone_verified boolean default false,
  full_name text,
  handle text unique,
  avatar_url text,
  reputation_score integer default 100,
  roles text[] default '{}',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create addresses table (with masked tokens for privacy)
create table addresses (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references users(id) on delete cascade not null,
  masked_token text unique not null,
  city text not null,
  state text not null,
  country text default 'US' not null,
  zip_code text not null,
  is_default boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create categories table
create table categories (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  slug text not null unique,
  description text,
  icon text,
  parent_id uuid references categories(id),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create items table
create table items (
  id uuid default uuid_generate_v4() primary key,
  owner_id uuid references users(id) on delete cascade not null,
  title text not null,
  description text,
  photos text[] default '{}',
  category_id uuid references categories(id),
  condition text check (condition in ('new', 'like_new', 'good', 'fair', 'poor')),
  weight_grams integer,
  dimensions text, -- JSON string with l/w/h
  status text default 'available' check (status in ('available', 'claimed', 'shipped', 'delivered', 'cancelled')),
  is_bundle_eligible boolean default true,
  bundle_deadline timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create shipping_quotes table
create table shipping_quotes (
  id uuid default uuid_generate_v4() primary key,
  item_id uuid references items(id) on delete cascade not null,
  carrier text not null,
  service text not null,
  cost_cents integer not null,
  estimated_days integer,
  label_type text,
  expires_at timestamp with time zone not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create shipments table
create table shipments (
  id uuid default uuid_generate_v4() primary key,
  item_id uuid references items(id) on delete cascade not null,
  buyer_id uuid references users(id) on delete cascade not null,
  quote_id uuid references shipping_quotes(id),
  tracking_number text,
  carrier text,
  service text,
  label_url text,
  status text default 'pending' check (status in ('pending', 'label_created', 'shipped', 'in_transit', 'delivered', 'returned', 'refunded')),
  shipped_at timestamp with time zone,
  delivered_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create payments table
create table payments (
  id uuid default uuid_generate_v4() primary key,
  shipment_id uuid references shipments(id) on delete cascade not null,
  stripe_payment_intent_id text unique not null,
  amount_cents integer not null,
  status text default 'pending' check (status in ('pending', 'succeeded', 'failed', 'refunded')),
  refunded_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create flags table for moderation
create table flags (
  id uuid default uuid_generate_v4() primary key,
  reporter_id uuid references users(id) on delete cascade not null,
  target_type text not null check (target_type in ('user', 'item', 'shipment')),
  target_id uuid not null,
  reason text not null,
  description text,
  status text default 'pending' check (status in ('pending', 'resolved', 'dismissed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create tags table for mutual aid categories
create table tags (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  category text,
  color text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create item_tags junction table
create table item_tags (
  item_id uuid references items(id) on delete cascade not null,
  tag_id uuid references tags(id) on delete cascade not null,
  primary key (item_id, tag_id)
);

-- Create indexes for performance
create index users_email_idx on users(email);
create index users_handle_idx on users(handle);
create index items_owner_id_idx on items(owner_id);
create index items_status_idx on items(status);
create index items_category_id_idx on items(category_id);
create index shipments_item_id_idx on shipments(item_id);
create index shipments_buyer_id_idx on shipments(buyer_id);
create index payments_shipment_id_idx on payments(shipment_id);
create index flags_target_idx on flags(target_type, target_id);
create index item_tags_item_id_idx on item_tags(item_id);

-- Enable Row Level Security
alter table users enable row level security;
alter table addresses enable row level security;
alter table items enable row level security;
alter table shipping_quotes enable row level security;
alter table shipments enable row level security;
alter table payments enable row level security;
alter table flags enable row level security;
alter table tags enable row level security;
alter table item_tags enable row level security;

-- Create RLS policies
-- Users can only see their own data
create policy "Users can view own profile" on users for select using (auth.uid() = id);
create policy "Users can update own profile" on users for update using (auth.uid() = id);

-- Addresses are private to users
create policy "Users can view own addresses" on addresses for select using (auth.uid() = user_id);
create policy "Users can insert own addresses" on addresses for insert with check (auth.uid() = user_id);
create policy "Users can update own addresses" on addresses for update using (auth.uid() = user_id);
create policy "Users can delete own addresses" on addresses for delete using (auth.uid() = user_id);

-- Items are public for browsing
create policy "Anyone can view available items" on items for select using (status = 'available');
create policy "Users can view own items" on items for select using (auth.uid() = owner_id);
create policy "Users can insert own items" on items for insert with check (auth.uid() = owner_id);
create policy "Users can update own items" on items for update using (auth.uid() = owner_id);

-- Shipping quotes are viewable by item participants
create policy "Item participants can view quotes" on shipping_quotes for select using (
  exists (
    select 1 from items
    where items.id = shipping_quotes.item_id
    and (items.owner_id = auth.uid() or items.status = 'claimed')
  )
);

-- Shipments are private to participants
create policy "Shipment participants can view shipment" on shipments for select using (
  buyer_id = auth.uid() or
  exists (select 1 from items where items.id = shipments.item_id and items.owner_id = auth.uid())
);
create policy "Buyers can update own shipments" on shipments for update using (auth.uid() = buyer_id);

-- Payments are private
create policy "Payment participants can view payment" on payments for select using (
  exists (
    select 1 from shipments
    where shipments.id = payments.shipment_id
    and (shipments.buyer_id = auth.uid() or exists (
      select 1 from items where items.id = shipments.item_id and items.owner_id = auth.uid()
    ))
  )
);

-- Flags are viewable by admins and reporters
create policy "Users can view own flags" on flags for select using (auth.uid() = reporter_id);
create policy "Admins can view all flags" on flags for select using (
  exists (select 1 from users where users.id = auth.uid() and 'admin' = any(users.roles))
);

-- Tags are public
create policy "Anyone can view tags" on tags for select using (true);

-- Item tags are public
create policy "Anyone can view item tags" on item_tags for select using (true);

-- Create functions for automatic updates
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

-- Create triggers for updated_at
create trigger update_users_updated_at before update on users for each row execute procedure update_updated_at_column();
create trigger update_items_updated_at before update on items for each row execute procedure update_updated_at_column();
create trigger update_shipments_updated_at before update on shipments for each row execute procedure update_updated_at_column();

-- Insert default categories
insert into categories (name, slug, description) values
  ('Electronics', 'electronics', 'Computers, phones, tablets, and accessories'),
  ('Clothing', 'clothing', 'Clothes, shoes, and accessories'),
  ('Books', 'books', 'Books, textbooks, and educational materials'),
  ('Home & Garden', 'home-garden', 'Furniture, decor, tools, and appliances'),
  ('Sports & Outdoors', 'sports-outdoors', 'Sports equipment and outdoor gear'),
  ('Baby & Kids', 'baby-kids', 'Items for children and families'),
  ('Art & Crafts', 'art-crafts', 'Art supplies and craft materials'),
  ('Other', 'other', 'Miscellaneous items');

-- Insert default tags for mutual aid
insert into tags (name, category, color) values
  ('Student Needs', 'education', '#3b82f6'),
  ('Queer/Trans Aid', 'community', '#ec4899'),
  ('Anti-Fascist', 'activism', '#ef4444'),
  ('Disability Support', 'accessibility', '#10b981'),
  ('Housing Assistance', 'housing', '#f59e0b'),
  ('Food Security', 'basic-needs', '#8b5cf6'),
  ('Mental Health', 'wellness', '#06b6d4'),
  ('Environmental', 'sustainability', '#84cc16');
