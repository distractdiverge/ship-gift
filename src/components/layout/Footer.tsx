'use client'

import React from 'react'
import Link from 'next/link'
import { Package, Heart, Shield, Truck } from 'lucide-react'

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container-padding">
        <div className="py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Company Info */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <div className="flex items-center justify-center w-8 h-8 bg-primary-600 rounded-lg">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">ShipGift</span>
              </div>
              <p className="text-gray-300 text-sm">
                A free marketplace where items are given away for free.
                You only pay for shipping. Built for mutual aid and community support.
              </p>
              <div className="flex space-x-4">
                <Link href="/about" className="text-gray-400 hover:text-white text-sm">
                  About
                </Link>
                <Link href="/privacy" className="text-gray-400 hover:text-white text-sm">
                  Privacy
                </Link>
                <Link href="/terms" className="text-gray-400 hover:text-white text-sm">
                  Terms
                </Link>
              </div>
            </div>

            {/* Browse */}
            <div>
              <h3 className="text-sm font-semibold mb-4">Browse</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/browse" className="text-gray-300 hover:text-white text-sm">
                    All Items
                  </Link>
                </li>
                <li>
                  <Link href="/browse?category=electronics" className="text-gray-300 hover:text-white text-sm">
                    Electronics
                  </Link>
                </li>
                <li>
                  <Link href="/browse?category=clothing" className="text-gray-300 hover:text-white text-sm">
                    Clothing
                  </Link>
                </li>
                <li>
                  <Link href="/browse?category=books" className="text-gray-300 hover:text-white text-sm">
                    Books
                  </Link>
                </li>
              </ul>
            </div>

            {/* Community */}
            <div>
              <h3 className="text-sm font-semibold mb-4">Community</h3>
              <ul className="space-y-2">
                <li>
                  <Link href="/mutual-aid" className="text-gray-300 hover:text-white text-sm">
                    Mutual Aid
                  </Link>
                </li>
                <li>
                  <Link href="/guidelines" className="text-gray-300 hover:text-white text-sm">
                    Community Guidelines
                  </Link>
                </li>
                <li>
                  <Link href="/help" className="text-gray-300 hover:text-white text-sm">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-white text-sm">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Features */}
            <div>
              <h3 className="text-sm font-semibold mb-4">Why ShipGift?</h3>
              <ul className="space-y-3">
                <li className="flex items-center space-x-2 text-sm text-gray-300">
                  <Heart className="w-4 h-4 text-red-400" />
                  <span>Free items, mutual aid focused</span>
                </li>
                <li className="flex items-center space-x-2 text-sm text-gray-300">
                  <Shield className="w-4 h-4 text-green-400" />
                  <span>Safe, secure transactions</span>
                </li>
                <li className="flex items-center space-x-2 text-sm text-gray-300">
                  <Truck className="w-4 h-4 text-blue-400" />
                  <span>Easy shipping & tracking</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">
              © 2024 ShipGift. Made with ❤️ for the community.
            </p>
            <p className="text-gray-400 text-sm mt-2 md:mt-0">
              Built on principles of mutual aid and accessibility.
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
