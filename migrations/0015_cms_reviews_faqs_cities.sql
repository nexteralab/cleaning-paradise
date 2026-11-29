-- CMS v2, etapa C: reviews, FAQs y contenido de las páginas de ciudad.

-- Reseñas de clientes (carrusel del home, servicios, ciudades, about y contacto).
-- Antes en src/lib/reviews.ts; se copian aquí y desde ahora la fuente es la base.
CREATE TABLE reviews (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	name TEXT NOT NULL,
	initials TEXT NOT NULL DEFAULT '',
	location TEXT NOT NULL DEFAULT '',
	text TEXT NOT NULL,
	published INTEGER NOT NULL DEFAULT 1,
	sort INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);

-- Preguntas frecuentes por página (page = ruta: "/" o "/cleaning-services-in-wa/<slug>").
-- answer en Markdown simple: [texto](/ruta) y **negrita**. Las FAQs de cada ciudad viven
-- con el resto del contenido de la ciudad (city_content).
CREATE TABLE faqs (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	page TEXT NOT NULL,
	question TEXT NOT NULL,
	answer TEXT NOT NULL,
	published INTEGER NOT NULL DEFAULT 1,
	sort INTEGER NOT NULL DEFAULT 0,
	created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);
CREATE INDEX faqs_page_idx ON faqs (page, sort);

-- Textos editados de una página de ciudad (/locations/<slug>). JSON con los campos que
-- se cambiaron; lo que no está usa el valor de src/features/locations/locations-data.ts.
CREATE TABLE city_content (
	slug TEXT PRIMARY KEY,
	data TEXT NOT NULL DEFAULT '{}',
	updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
	updated_by TEXT
);

-- Contenido actual (generado desde el código el 2026-11-29).
INSERT INTO reviews (name, initials, location, text, sort) VALUES
	('Camilo P.', 'MG', 'Bellevue, WA', 'Cleaning Paradise has been amazing to work with. Their communication is always prompt, professional, and friendly. The quality of their cleaning service is outstanding, and they consistently pay attention to the details. Their pricing is also very reasonable for the level of service they provide. It''s hard to find a company that combines reliability, quality, and affordability so well. I highly recommend Cleaning Paradise to anyone in the Seattle area looking for a trustworthy cleaning service.', 0),
	('Brenda G.', 'JC', 'Kirkland, WA', 'Allizon was a true lifesaver during a family crisis. We all live out of state. She moved her schedule around to assist with a cleaning for a terminally ill family member and a disabled child. She came in with no judgement, we talked priorities and the team went to town. The house looked so nice and smelled so fresh, I would never have been able to pull that off without her help. This wasn''t a normal clean as I needed help moving furniture around to accommodate a large group of people in the middle of trying to get the house ready for sale. We will be working with her again in the future and highly recommend Cleaning Paradise LLC for all your cleaning needs. They are amazing and the house shined when the whole family showed up for the funeral.', 1),
	('Roynerah B', 'AL', 'Seattle, WA', 'We''ve been using Cleaning Paradise''s services for about 6 months, almost monthly. Allizon and her team are excellent, always communicating well, working with our schedules and very kind. We always love how spotless they make our home, especially with us having a pet dog that sheds a lot! Happy to keep their services for many more months to come!', 2),
	('Melissa H.', 'MH', 'Greater Seattle, WA', 'We love Cleaning Paradise! We look forward to them coming every two weeks. We have arranged for a standard set of to-dos as well as a "project" like the oven or our downstairs bathroom that don''t need regular cleaning. When we don''t tell them which project we''d like, they always just find something to tackle and exceed our expectations. Love them!!', 3),
	('Jay K.', 'JK', 'Greater Seattle, WA', 'I had a great experience with the team for a one-time deep cleaning; the quality was as good as I''ve seen after trying several different local options. I plan to work with them again for regular cleanings!', 4),
	('Beth L.', 'BL', 'Greater Seattle, WA', 'Allizon and her partner did an amazing and completely thorough job, even down to scrubbing the top of the baseboards and cleaning inside the dishwasher. They made the bathroom look like new! I will definitely use her again and again.', 5),
	('Amber & Tyson S.', 'AS', 'Greater Seattle, WA', 'We love Cleaning Paradise and use them as our monthly cleaning service. They are fast and thorough. They come as a team of three, which I really appreciate as previous cleaning services would only send one person. They are very responsive over text and very flexible, making scheduling a breeze. I also really appreciate the little touches and extra effort on their part.', 6),
	('Chincholi H.', 'CH', 'Greater Seattle, WA', 'I recently hired Cleaning Paradise to help unpack and clean my new home, and I couldn''t be happier with their service! The team was professional, efficient, and incredibly thorough. They unpacked all of my boxes with care, organized everything neatly, and left my house sparkling clean. I highly recommend them!', 7),
	('Connie A.', 'CA', 'Greater Seattle, WA', 'Cleaning Paradise''s team did a phenomenal job on my home. They went way above and beyond my expectations. I was blown away. I can''t recommend them highly enough!! What a blessing to have my house cleaned for me. So grateful.', 8);

INSERT INTO faqs (page, question, answer, sort) VALUES
	('/', 'What areas do you serve?', 'Looking for maid service or cleaning near me? We provide maid and housekeeping services across Lynnwood, Seattle, Bellevue, Kirkland, Edmonds, Bothell, Shoreline, and Mercer Island. Visit our [locations page here](/locations) to see details for your city.', 0),
	('/', 'How is the price for maid service calculated?', 'Every home is different, so we don''t use a one size fits all price. We look at your home''s size, its condition, and how often you''d like our maids to come, then put together a custom quote just for you. Getting that quote is fast and free, no guessing, no surprises when the invoice arrives. [Request your free quote here](/contact) and we''ll get back to you right away.', 1),
	('/', 'Do you bring your own cleaning supplies and equipment?', 'Yes. Every maid arrives with all the supplies, tools, and equipment needed to get your home spotless, including vacuums, mops, and eco friendly products. You don''t need to provide anything. If you prefer we use a specific product you already own, just mention it when booking and we''ll gladly use it.', 2),
	('/', 'What if I have pets at home during the cleaning?', 'No problem at all. Our housekeepers are comfortable working around cats, dogs, and other pets. Just let us know when booking if your pet needs extra space or has any sensitivities, and we''ll plan the visit around them. All our products are pet safe, so your furry family members stay protected too.', 3),
	('/', 'What payment methods do you accept?', 'We accept all major credit and debit cards, along with payments through Jobber, our online booking and invoicing platform. You''ll get a clear quote before the cleaning starts, and payment is processed securely once the job is done. No cash needed, no surprises on the invoice. Ready to get a quote? [Contact us here](/contact).', 4),
	('/', 'Do you offer same day cleaning service?', 'We do our best to accommodate same day requests whenever our schedule allows, especially for standard cleaning visits. For deep cleaning, move in or move out cleaning, or larger jobs, we recommend booking a day or two ahead to guarantee availability. Get in touch and we''ll let you know the soonest opening.', 5),
	('/', 'Do I need to be home during the cleaning?', 'Not at all. Many of our clients give us a key, a code, or arrange access another way so we can clean while they''re at work or running errands. Your home and belongings are always treated with care and respect, whether you''re there or not.', 6),
	('/', 'What''s the difference between regular maid service and deep cleaning?', 'Standard cleaning covers your home''s recurring maintenance: vacuuming, mopping, wiping surfaces, sanitizing bathrooms and kitchens, and taking out trash. Deep cleaning goes further, including inside appliances, behind furniture, grout lines, baseboards, and every surface you''d normally skip. [See all the services we offer](/cleaning-services-in-wa) and our team can help you decide which fits your current situation.', 7),
	('/cleaning-services-in-wa/standard-cleaning', 'How much does standard cleaning cost in Seattle?', 'Pricing depends on your home size and how often you want service. Recurring housekeeping plans are usually lower per visit than one time cleans. Fill out the form above for a free quote with no strings attached.', 0),
	('/cleaning-services-in-wa/standard-cleaning', 'What is the difference between standard cleaning and deep cleaning?', 'Standard cleaning covers your regular upkeep: floors, kitchens, bathrooms and dusting. [Deep Cleaning](/cleaning-services-in-wa/deep-cleaning) goes further and tackles buildup, grime and high touch surfaces that need disinfection. Many clients start with a deep clean and then move to recurring housekeeping to keep it that way.', 1),
	('/cleaning-services-in-wa/standard-cleaning', 'Can I set up recurring housekeeping visits?', 'Yes. Weekly, biweekly and monthly plans are all available and you can change the frequency whenever you need to. Recurring clients also get priority scheduling with the same maid when possible.', 2),
	('/cleaning-services-in-wa/standard-cleaning', 'Are your maids background checked?', 'Every maid on our team is interviewed, background checked and trained before they ever step into a client''s home. Your safety and comfort come first.', 3),
	('/cleaning-services-in-wa/standard-cleaning', 'Do you offer standard cleaning for seniors?', 'Yes. We offer flexible and attentive cleaning services for seniors including light housekeeping and home care support. Just let us know any specific needs when you request your quote.', 4),
	('/cleaning-services-in-wa/deep-cleaning', 'What does a deep cleaning service include?', 'Deep cleaning covers everything a standard clean does plus baseboards, vents, light fixtures, inside appliances, grout scrubbing, full sanitization of kitchen surfaces and complete bathroom disinfection. It is a top to bottom reset for your home.', 0),
	('/cleaning-services-in-wa/deep-cleaning', 'How is deep cleaning different from regular house cleaning?', 'Standard cleaning keeps a tidy home maintained. Deep cleaning tackles the buildup and the areas that do not get touched weekly: behind appliances, inside cabinets, detailed bathroom disinfection and more. Most clients book a deep clean first and then switch to recurring housekeeping.', 1),
	('/cleaning-services-in-wa/deep-cleaning', 'Do you sanitize kitchen surfaces and disinfect bathrooms?', 'Yes. Kitchen surface sanitization and bathroom disinfection are a core part of every deep clean. We use EPA registered disinfectants that eliminate bacteria and viruses on contact.', 2),
	('/cleaning-services-in-wa/deep-cleaning', 'Is your deep cleaning safe for homes with kids, pets or seniors?', 'Yes. We use environmental cleaning products that disinfect effectively while staying safe for sensitive households including families who need cleaning services for seniors.', 3),
	('/cleaning-services-in-wa/deep-cleaning', 'How often should I book a deep clean?', 'Most homes benefit from a deep clean every 3 to 6 months, especially before seasonal changes or after a health event. Many clients then keep results going with recurring housekeeping in between.', 4),
	('/cleaning-services-in-wa/commercial-cleaning', 'What does commercial cleaning include?', 'Our commercial and janitorial services typically include trash removal, restroom sanitation, floor care, dusting, disinfection of high touch surfaces and breakroom or kitchen cleaning. The scope is fully customized to your business.', 0),
	('/cleaning-services-in-wa/commercial-cleaning', 'Can you clean our office after business hours?', 'Yes. We offer early morning, evening and overnight cleaning so your team is never disrupted. Many of our Seattle clients prefer this setup.', 1),
	('/cleaning-services-in-wa/commercial-cleaning', 'Do you work with multiple business locations?', 'Yes. We support multi location accounts across Seattle, WA with consistent standards and a single point of contact for scheduling.', 2),
	('/cleaning-services-in-wa/commercial-cleaning', 'How much does commercial cleaning cost in Seattle?', 'Cost depends on square footage, frequency and scope of service. Request a free quote and we will send you a custom proposal for your space.', 3),
	('/cleaning-services-in-wa/commercial-cleaning', 'Can I book a one time deep clean for my office?', 'Absolutely. Many clients start with a one time deep clean and then move into a recurring janitorial schedule. We support both options.', 4),
	('/cleaning-services-in-wa/move-in-out', 'What is included in a move out cleaning checklist?', 'Our move out clean covers every room: inside cabinets and drawers, appliance interiors and exteriors, baseboards, light fixtures, window sills and all floors. Everything needed for a spotless handoff.', 0),
	('/cleaning-services-in-wa/move-in-out', 'Will move out cleaning help me get my security deposit back?', 'A thorough move out clean is one of the first things landlords check before returning a deposit. Our checklist is built to meet standard move out expectations so you have the best shot at a full return.', 1),
	('/cleaning-services-in-wa/move-in-out', 'Can you clean an empty apartment in Seattle on short notice?', 'We do our best to accommodate tight timelines. Reach out as early as possible and we will work to fit your move date.', 2),
	('/cleaning-services-in-wa/move-in-out', 'Do you clean inside the oven and refrigerator?', 'Yes. Interior appliance cleaning is a standard part of every move in and move out service.', 3),
	('/cleaning-services-in-wa/move-in-out', 'How far in advance should I book a move out clean?', 'We recommend booking 1 to 2 weeks ahead when you can, especially during busy moving periods. That said, we accommodate last minute requests when our schedule allows.', 4),
	('/cleaning-services-in-wa/carpet-cleaning', 'How long does it take for carpets to dry after cleaning?', 'Most carpets dry within 4 to 8 hours with proper airflow thanks to our low moisture extraction process. We will share specific drying tips after your appointment.', 0),
	('/cleaning-services-in-wa/carpet-cleaning', 'Can you remove pet stains and odors from carpet?', 'Yes. Pet stain and odor treatment is one of our most requested services. We use enzyme based solutions designed to break down the odor at the source, not just cover it up.', 1),
	('/cleaning-services-in-wa/carpet-cleaning', 'Do you offer window cleaning in Seattle too?', 'We do. Window cleaning pairs really well with carpet cleaning for clients who want a full refresh in one visit. Ask about bundled pricing when you request your quote.', 2),
	('/cleaning-services-in-wa/carpet-cleaning', 'Is your carpet cleaning safe for kids and pets?', 'Yes. As part of our environmental cleaning services we use solutions that clean effectively without leaving harsh residue behind. Safe for everyone in the home.', 3),
	('/cleaning-services-in-wa/carpet-cleaning', 'How often should carpets be professionally cleaned?', 'Most homes benefit from professional carpet cleaning every 6 to 12 months. Homes with pets, kids or high foot traffic usually do better with more frequent visits.', 4),
	('/cleaning-services-in-wa/packing-unpacking', 'Do you provide boxes and packing materials?', 'To keep our packing service flexible and affordable, clients provide all necessary packing materials, such as boxes, bubble wrap, tape, and packing paper. Our team will handle the packing with care using the supplies you have ready.', 0),
	('/cleaning-services-in-wa/packing-unpacking', 'Can you unpack and organize my kitchen and closets?', 'Yes. Unpacking includes organizing kitchens, closets, bathrooms and any other rooms you want set up properly, not just emptying boxes onto shelves.', 1),
	('/cleaning-services-in-wa/packing-unpacking', 'Can I combine packing and unpacking with move in out cleaning?', 'Absolutely. Many clients combine both services for a fully coordinated and hands off moving day. It is one of the most popular bundles we offer.', 2),
	('/cleaning-services-in-wa/packing-unpacking', 'How many team members will be at my home?', 'Crew size depends on your home size and your timeline. We will recommend the right number when you request your free quote.', 3),
	('/cleaning-services-in-wa/packing-unpacking', 'Is packing and unpacking available on short notice?', 'We accommodate quick turnaround moves when our schedule allows. Reach out as early as you can to lock in your preferred date.', 4);
