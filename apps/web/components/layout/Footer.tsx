"use client";

import React from "react";
import Link from "next/link";
import { Mail, Phone, MapPin } from "lucide-react";
import { InstagramIcon, YoutubeIcon, FacebookIcon } from "@/components/ui/SocialIcons";
import { Setting } from "@music-label/shared";
import OneRoofLogo from "@/components/ui/OneRoofLogo";

interface FooterProps {
  settings: Setting;
}

export default function Footer({ settings }: FooterProps) {
  const currentYear = 2026;

  return (
    <footer
      className="relative border-t border-white/15 pt-20 pb-12 overflow-hidden text-white/90"
      style={{
        background:
          "linear-gradient(135deg, #1E3A8A 0%, #6B21A8 28%, #E11D48 64%, #EA580C 100%)",
      }}
    >
      {/* Subtle watermark typography matching the console card aesthetic */}
      <div
        aria-hidden="true"
        className="absolute bottom-4 right-4 text-[70px] sm:text-[120px] lg:text-[150px] font-black text-black/[0.12] leading-none pointer-events-none font-heading select-none uppercase"
      >
        ONE ROOF
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 pb-16 border-b border-white/20">
          {/* Col 1: Brand & Statement (5 cols) */}
          <div className="lg:col-span-5 flex flex-col space-y-6">
            <Link href="/" className="inline-flex items-center">
              <OneRoofLogo size="lg" variant="horizontal" tone="white" />
            </Link>

            <p className="text-sm leading-relaxed max-w-sm text-white/85">
              {settings.footerText}
            </p>

            <div className="flex items-center space-x-3 pt-2">
              {settings.socialLinks.instagram && (
                <a
                  href={settings.socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-200 hover:bg-white hover:text-[#e11d48] hover:border-white"
                  aria-label="Instagram"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {settings.socialLinks.youtube && (
                <a
                  href={settings.socialLinks.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-200 hover:bg-white hover:text-[#e11d48] hover:border-white"
                  aria-label="YouTube"
                >
                  <YoutubeIcon className="w-4 h-4" />
                </a>
              )}
              {settings.socialLinks.facebook && (
                <a
                  href={settings.socialLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm text-white flex items-center justify-center transition-all duration-200 hover:bg-white hover:text-[#e11d48] hover:border-white"
                  aria-label="Facebook"
                >
                  <FacebookIcon className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          {/* Col 2: Quick Links (3 cols) */}
          <div className="lg:col-span-3 flex flex-col space-y-4">
            <h4 className="font-heading text-sm font-semibold tracking-[0.15em] text-white uppercase">
              EXPLORE
            </h4>
            <ul className="flex flex-col space-y-2.5 text-sm text-white/85">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/movies" className="transition-colors hover:text-white">
                  Movies
                </Link>
              </li>
              <li>
                <Link href="/music" className="transition-colors hover:text-white">
                  Music
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="transition-colors hover:text-white">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact & Headquarters (4 cols) */}
          <div className="lg:col-span-4 flex flex-col space-y-4">
            <h4 className="font-heading text-sm font-semibold tracking-[0.15em] text-white uppercase">
              REACH US
            </h4>
            <ul className="flex flex-col space-y-3 text-sm text-white/90">
              <li className="flex items-start space-x-3">
                <MapPin className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>{settings.address || "Tamil Nadu, India"}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone className="w-4 h-4 text-white shrink-0" />
                <span>{settings.bookingPhone}</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail className="w-4 h-4 text-white shrink-0" />
                <span>{settings.bookingEmail}</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Credits & Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-white/80 space-y-4 sm:space-y-0">
          <p>© {currentYear} {settings.siteName}. All rights reserved. Please don&apos;t re-upload our songs or videos without permission.</p>
          <div className="flex items-center space-x-6">
            <span>Tamil Movies</span>
            <span>Music Distribution</span>
            <span>Copyright Protection</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
