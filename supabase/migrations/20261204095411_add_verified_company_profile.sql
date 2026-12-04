
insert into public.services(slug,name,category,description,availability_note,is_verified,is_published,source_reference)
values(
 'company-profile-and-contact',
 'Deurali Travel company information',
 'general',
 'Deurali Travel is an independent travel agency established in 2005. Its office is at 196 Northolt Road, South Harrow, London HA2 0EN, United Kingdom. The published contact telephone number is 0208 952 7061. The agency describes a specialist focus on Nepal flight enquiries and international air-ticket enquiries.',
 'Contact the Deurali team directly to confirm current office arrangements and any service details not shown in the approved records. No opening hours are recorded here.',
 true,
 true,
 'https://www.deuralitravel.co.uk/about-us'
)
on conflict(slug) do update
set name=excluded.name,category=excluded.category,description=excluded.description,availability_note=excluded.availability_note,is_verified=excluded.is_verified,is_published=excluded.is_published,source_reference=excluded.source_reference,updated_at=now();
