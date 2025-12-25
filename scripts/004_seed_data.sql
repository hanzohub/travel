-- Seed sample destinations
INSERT INTO public.destinations (name, country, description, short_description, image_url, featured) VALUES
('Paris', 'France', 'The City of Light, known for its art, fashion, gastronomy and culture. Home to iconic landmarks like the Eiffel Tower, Louvre Museum, and Notre-Dame Cathedral.', 'Explore the romantic capital of France', '/placeholder.svg?height=400&width=600', true),
('Tokyo', 'Japan', 'A bustling metropolis blending ultra-modern and traditional. From neon-lit skyscrapers to historic temples, Tokyo offers an unforgettable experience.', 'Discover the vibrant culture of Japan', '/placeholder.svg?height=400&width=600', true),
('Bali', 'Indonesia', 'A tropical paradise known for its forested volcanic mountains, iconic rice paddies, beaches and coral reefs. Experience unique Hindu culture and spirituality.', 'Relax in this tropical paradise', '/placeholder.svg?height=400&width=600', true),
('New York', 'USA', 'The city that never sleeps. Experience world-class museums, Broadway shows, diverse cuisine, and iconic landmarks like the Statue of Liberty and Times Square.', 'Experience the Big Apple', '/placeholder.svg?height=400&width=600', true),
('Dubai', 'UAE', 'A futuristic city in the desert. Marvel at the world''s tallest building, luxury shopping, ultramodern architecture, and a lively nightlife scene.', 'Luxury and adventure in the desert', '/placeholder.svg?height=400&width=600', true),
('Rome', 'Italy', 'The Eternal City filled with ancient history. Walk through the Colosseum, Vatican City, and enjoy authentic Italian cuisine in charming piazzas.', 'Step back in time to ancient Rome', '/placeholder.svg?height=400&width=600', false);

-- Seed sample bank account
INSERT INTO public.bank_accounts (bank_name, account_holder, account_number, routing_number, swift_code, currency, instructions, active) VALUES
('Global Travel Bank', 'Wanderlust Travel Agency', '1234567890', '021000021', 'GLTBUS33', 'USD', 'Please include your booking reference number in the transfer description. Send payment confirmation to payments@wanderlust-travel.com', true);
