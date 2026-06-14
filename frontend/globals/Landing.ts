import type { GlobalConfig } from 'payload'

import { isLoggedIn, publicRead } from '@/lib/cms/payload-access'

import { linkFields } from './fields/link'

export const Landing: GlobalConfig = {
  slug: 'landing',
  label: 'Landing page',
  access: {
    read: publicRead,
    update: isLoggedIn,
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Hero',
          fields: [
            { name: 'heroBadge', type: 'text', defaultValue: 'Women Supporting Women' },
            { name: 'heroTitle', type: 'textarea', defaultValue: "Get Things Done with a Girl's Girl" },
            { name: 'heroSubtitle', type: 'textarea' },
            { name: 'ctaTitle', type: 'text', defaultValue: 'Ready to Join?' },
            { name: 'ctaBody', type: 'textarea' },
            { name: 'footerTagline', type: 'text', defaultValue: 'Home help, handled by women. Verified, trusted, booked in minutes.' },
          ],
        },
        {
          label: 'Navigation',
          fields: [
            { name: 'navLinks', type: 'array', fields: linkFields },
            {
              name: 'footerLinks',
              type: 'group',
              fields: [
                { name: 'services', type: 'array', fields: linkFields },
                { name: 'platform', type: 'array', fields: linkFields },
                { name: 'legal', type: 'array', fields: linkFields },
              ],
            },
          ],
        },
        {
          label: 'Sections',
          fields: [
            { name: 'trustBadges', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
            {
              name: 'stats',
              type: 'array',
              fields: [
                { name: 'value', type: 'text', required: true },
                { name: 'label', type: 'textarea', required: true },
              ],
            },
            {
              name: 'services',
              type: 'array',
              fields: [
                { name: 'id', type: 'text', required: true },
                { name: 'label', type: 'text', required: true },
                { name: 'description', type: 'text', required: true },
                {
                  name: 'icon',
                  type: 'select',
                  required: true,
                  options: ['wrench', 'zap', 'hammer', 'package', 'sparkles', 'truck', 'paintbrush', 'monitor', 'shopping-bag'],
                },
              ],
            },
            {
              name: 'howSteps',
              type: 'array',
              fields: [
                { name: 'number', type: 'text', required: true },
                { name: 'title', type: 'text', required: true },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'safetyChecks',
              type: 'array',
              fields: [
                { name: 'title', type: 'text', required: true },
                { name: 'body', type: 'textarea', required: true },
              ],
            },
            {
              name: 'safetyCardRows',
              type: 'array',
              fields: [
                { name: 'label', type: 'text', required: true },
                { name: 'status', type: 'text', required: true },
              ],
            },
            { name: 'proPerks', type: 'array', fields: [{ name: 'text', type: 'text', required: true }] },
            {
              name: 'providerCards',
              type: 'array',
              fields: [
                { name: 'initial', type: 'text', required: true },
                { name: 'name', type: 'text', required: true },
                { name: 'role', type: 'text', required: true },
                { name: 'location', type: 'text', required: true },
                { name: 'rating', type: 'text', required: true },
                { name: 'meta', type: 'text', required: true },
                {
                  name: 'colorVar',
                  type: 'select',
                  required: true,
                  options: ['--clay', '--plum', '--sage'],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
