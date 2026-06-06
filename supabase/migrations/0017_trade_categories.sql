-- Expand the service categories to 15 trades-focused entries.
-- The original 5 slugs (general, cleaning, moving, errands, professional) remain unchanged.
-- New slugs are inserted; existing names are updated if they differ.
insert into public.service_categories (slug, name)
values
  ('general',          'General help'),
  ('cleaning',         'Cleaning'),
  ('moving',           'Moving & lifting'),
  ('errands',          'Errands'),
  ('professional',     'Professional services'),
  ('plumbing',         'Plumbing'),
  ('carpentry',        'Carpentry & woodwork'),
  ('electrical',       'Electrical'),
  ('painting',         'Painting & decorating'),
  ('landscaping',      'Landscaping & gardening'),
  ('tiling-flooring',  'Tiling & flooring'),
  ('heating-hvac',     'Heating & HVAC'),
  ('roofing',          'Roofing'),
  ('locksmith',        'Locksmith'),
  ('appliance-repair', 'Appliance repair')
on conflict (slug) do update set name = excluded.name;
