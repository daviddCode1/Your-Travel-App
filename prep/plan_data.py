"""Builds plan-2027.json: checked 2027 events and everyday trip ideas for the planner.

Event status: c = dates confirmed by the organiser (checked 20 Dec 2026)
              u = usual dates by a fixed rule (same weekday/date every year), check before booking
              t = not announced yet, month only
Vibes: fest (festivals & music), urban (Afrobeats & urban), city (city breaks & nightlife),
       beach, food (food & culture), sport, nature
Cost c: on-the-ground cost incl. tickets, 1 = cheap, 3 = pricey. Family f: 1 = fine for kids.
"""
import json, sys, os, unicodedata

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cities = json.load(open(os.path.join(ROOT, 'site-plan/cities.json')))
idx = {}
for r in cities:
    idx.setdefault((r[0], r[1]), r)

def fold(s):
    return ''.join(c for c in unicodedata.normalize('NFD', s) if not unicodedata.combining(c)).lower()

small = {}
def town(name, cc):
    k = fold(name)[0]
    k = k if 'a' <= k <= 'z' else '_'
    if k not in small:
        small[k] = json.load(open(os.path.join(ROOT, 'site-plan/places', k + '.json')))
    for r in small[k]:
        if r[0] == name and r[1] == cc:
            return r
    return None

missing = []
def where(look, cc, ll):
    if ll:
        return ll
    r = idx.get((look, cc)) or town(look, cc)
    if not r:
        missing.append((look, cc)); return (0, 0)
    return (r[2], r[3])

# id, name, place shown, country, lookup city or (lat, lon), start, end, status, month, vibes, cost, family, kind, emoji, extra
E = [
 # ---- UK
 ('glasto', 'Glastonbury Festival', 'Glastonbury', 'GB', (51.155, -2.586), '2027-06-23', '2027-06-27', 'c', 0, 'fest', 3, 1, 'fest', '🎪', ''),
 ('bst', 'BST Hyde Park', 'London', 'GB', 'London', '2027-06-24', '2027-07-11', 'c', 0, 'fest city', 2, 1, 'concerts', '🎤', ''),
 ('parklife', 'Parklife', 'Manchester', 'GB', 'Manchester', '2027-07-10', '2027-07-11', 'c', 0, 'fest urban', 2, 0, 'fest', '🎶', ''),
 ('download', 'Download Festival', 'Castle Donington', 'GB', (52.830, -1.375), '2027-06-09', '2027-06-13', 'c', 0, 'fest', 2, 0, 'fest', '🤘', ''),
 ('iow', 'Isle of Wight Festival', 'Newport, Isle of Wight', 'GB', (50.700, -1.290), '2027-06-17', '2027-06-20', 'c', 0, 'fest', 2, 1, 'fest', '🎪', ''),
 ('hoopla', 'Mighty Hoopla', 'London', 'GB', 'London', '2027-06-05', '2027-06-06', 'c', 0, 'fest city', 2, 0, 'fest', '🌈', ''),
 ('boardmasters', 'Boardmasters', 'Newquay', 'GB', (50.415, -5.073), '2027-08-04', '2027-08-08', 'c', 0, 'fest beach', 2, 0, 'fest', '🏄', ''),
 ('boomtown', 'Boomtown', 'Winchester', 'GB', (51.055, -1.240), '2027-08-11', '2027-08-15', 'c', 0, 'fest', 2, 0, 'fest', '🎪', ''),
 ('creamfields', 'Creamfields', 'Daresbury', 'GB', (53.340, -2.630), '2027-08-26', '2027-08-29', 'c', 0, 'fest', 2, 0, 'fest', '🎧', ''),
 ('reading', 'Reading Festival', 'Reading', 'GB', 'Reading', '2027-08-26', '2027-08-29', 'c', 0, 'fest', 2, 0, 'fest', '🎸', ''),
 ('latitude', 'Latitude', 'Southwold', 'GB', (52.330, 1.580), '2027-07-22', '2027-07-25', 'c', 0, 'fest', 2, 1, 'fest', '🎪', ''),
 ('tramlines', 'Tramlines', 'Sheffield', 'GB', 'Sheffield', '2027-07-23', '2027-07-25', 'c', 0, 'fest city', 1, 1, 'fest', '🎶', ''),
 ('ape', 'All Points East', 'London', 'GB', 'London', '2027-08-20', '2027-08-27', 'c', 0, 'fest city', 2, 0, 'concerts', '🎤', ''),
 ('greenman', 'Green Man', 'Crickhowell', 'GB', (51.860, -3.140), '2027-08-19', '2027-08-22', 'c', 0, 'fest nature', 2, 1, 'fest', '🌿', ''),
 ('kendal', 'Kendal Calling', 'Lake District', 'GB', (54.610, -2.790), '2027-07-29', '2027-08-01', 'c', 0, 'fest nature', 2, 1, 'fest', '⛰️', ''),
 ('lstd', 'Love Saves the Day', 'Bristol', 'GB', 'Bristol', '2027-05-29', '2027-05-30', 'c', 0, 'fest urban', 1, 0, 'fest', '🎶', ''),
 ('bigweekend', 'BBC Radio 1’s Big Weekend', 'Brighton', 'GB', 'Brighton', '2027-05-28', '2027-05-30', 'c', 0, 'fest', 1, 0, 'fest', '📻', ''),
 ('africaoye', 'Africa Oyé', 'Liverpool', 'GB', 'Liverpool', '2027-06-19', '2027-06-20', 'c', 0, 'fest urban food', 1, 1, 'fest', '🌍', ''),
 ('nhc', 'Notting Hill Carnival', 'London', 'GB', 'London', '2027-08-29', '2027-08-30', 'u', 0, 'urban food city', 1, 1, 'carnival', '💃', ''),
 ('fringe', 'Edinburgh Festival Fringe', 'Edinburgh', 'GB', 'Edinburgh', '', '', 't', 8, 'food city', 2, 1, 'culture', '🎭', ''),
 ('hogmanay', 'Edinburgh’s Hogmanay', 'Edinburgh', 'GB', 'Edinburgh', '2027-12-30', '2027-12-31', 'u', 0, 'fest city', 2, 1, 'newyear', '🎆', ''),
 ('wimbledon', 'Wimbledon', 'London', 'GB', 'London', '2027-06-28', '2027-07-11', 'c', 0, 'sport city', 2, 1, 'tennis', '🎾', ''),
 ('silverstone', 'British Grand Prix', 'Silverstone', 'GB', (52.079, -1.017), '2027-07-02', '2027-07-04', 'c', 0, 'sport', 3, 1, 'f1', '🏎️', ''),
 ('wireless', 'Wireless Festival', 'London', 'GB', 'London', '', '', 't', 7, 'urban fest', 2, 0, 'fest', '🎤', ''),
 # ---- Europe
 ('afronation', 'Afro Nation Portugal', 'Portimão', 'PT', 'Portimão', '2027-06-09', '2027-06-11', 'c', 0, 'urban fest beach', 2, 0, 'fest', '🌍', ''),
 ('primavera', 'Primavera Sound', 'Barcelona', 'ES', 'Barcelona', '2027-06-02', '2027-06-06', 'c', 0, 'fest city', 2, 0, 'fest', '🎶', ''),
 ('sonar', 'Sónar', 'Barcelona', 'ES', 'Barcelona', '2027-06-17', '2027-06-19', 'c', 0, 'fest city', 2, 0, 'fest', '🎧', ''),
 ('madcool', 'Mad Cool', 'Madrid', 'ES', 'Madrid', '2027-07-07', '2027-07-10', 'c', 0, 'fest city', 2, 0, 'fest', '🎸', ''),
 ('bbk', 'Bilbao BBK Live', 'Bilbao', 'ES', 'Bilbao', '2027-07-08', '2027-07-10', 'c', 0, 'fest food', 2, 0, 'fest', '🎶', ''),
 ('tomorrowland', 'Tomorrowland', 'Boom', 'BE', 'Boom', '2027-07-16', '2027-07-18', 'c', 0, 'fest', 3, 0, 'fest', '🎧', 'tml'),
 ('roskilde', 'Roskilde Festival', 'Roskilde', 'DK', 'Roskilde', '2027-06-26', '2027-07-03', 'c', 0, 'fest', 2, 0, 'fest', '🎪', ''),
 ('werchter', 'Rock Werchter', 'Werchter', 'BE', (50.970, 4.700), '2027-07-01', '2027-07-04', 'c', 0, 'fest', 2, 0, 'fest', '🎸', ''),
 ('sziget', 'Sziget', 'Budapest', 'HU', 'Budapest', '2027-08-10', '2027-08-14', 'c', 0, 'fest city', 2, 0, 'fest', '🎪', ''),
 ('untold', 'UNTOLD', 'Cluj-Napoca', 'RO', 'Cluj-Napoca', '2027-08-05', '2027-08-08', 'c', 0, 'fest', 1, 0, 'fest', '🎧', ''),
 ('ultraeu', 'Ultra Europe', 'Split', 'HR', 'Split', '2027-07-09', '2027-07-11', 'c', 0, 'fest beach', 2, 0, 'fest', '🎧', ''),
 ('hideout', 'Hideout', 'Novalja', 'HR', (44.557, 14.885), '2027-06-29', '2027-07-02', 'c', 0, 'fest beach urban', 2, 0, 'fest', '🏝️', ''),
 ('ade', 'Amsterdam Dance Event', 'Amsterdam', 'NL', 'Amsterdam', '2027-10-20', '2027-10-24', 'c', 0, 'fest city', 2, 0, 'fest', '🎧', ''),
 ('picnic', 'Electric Picnic', 'Stradbally', 'IE', (53.010, -7.150), '2027-08-27', '2027-08-29', 'c', 0, 'fest', 2, 1, 'fest', '🎪', ''),
 ('lollaberlin', 'Lollapalooza Berlin', 'Berlin', 'DE', 'Berlin', '2027-07-17', '2027-07-18', 'c', 0, 'fest urban city', 2, 1, 'fest', '🎤', ''),
 ('kappa', 'Kappa FuturFestival', 'Turin', 'IT', 'Turin', '2027-07-02', '2027-07-04', 'c', 0, 'fest city', 2, 0, 'fest', '🎧', ''),
 ('opener', 'Open’er', 'Gdynia', 'PL', 'Gdynia', '2027-06-30', '2027-07-03', 'c', 0, 'fest beach', 1, 0, 'fest', '🎶', ''),
 ('flow', 'Flow Festival', 'Helsinki', 'FI', 'Helsinki', '2027-08-13', '2027-08-15', 'c', 0, 'fest city', 2, 0, 'fest', '🎶', ''),
 ('streetparade', 'Street Parade', 'Zurich', 'CH', 'Zurich', '2027-08-14', '2027-08-14', 'c', 0, 'fest city', 3, 0, 'parade', '🎉', ''),
 ('kingsday', 'King’s Day', 'Amsterdam', 'NL', 'Amsterdam', '2027-04-27', '2027-04-27', 'u', 0, 'city fest', 2, 1, 'culture', '👑', ''),
 ('fete', 'Fête de la Musique', 'Paris', 'FR', 'Paris', '2027-06-21', '2027-06-21', 'u', 0, 'fest city', 1, 1, 'culture', '🎶', ''),
 ('fallas', 'Las Fallas', 'Valencia', 'ES', 'Valencia', '2027-03-15', '2027-03-19', 'u', 0, 'food city fest', 1, 1, 'culture', '🔥', ''),
 ('tomatina', 'La Tomatina', 'Buñol', 'ES', (39.420, -0.790), '2027-08-25', '2027-08-25', 'u', 0, 'food fest', 1, 0, 'culture', '🍅', ''),
 ('stpatricks', 'St Patrick’s Festival', 'Dublin', 'IE', 'Dublin', '2027-03-17', '2027-03-17', 'u', 0, 'city food fest', 2, 1, 'parade', '☘️', ''),
 ('oktoberfest', 'Oktoberfest', 'Munich', 'DE', 'Munich', '2027-09-18', '2027-10-03', 'u', 0, 'food city', 2, 1, 'culture', '🍺', ''),
 ('venice', 'Venice Carnival', 'Venice', 'IT', 'Venice', '', '', 't', 2, 'food city', 2, 1, 'carnival', '🎭', ''),
 ('viennaxmas', 'Vienna Christmas markets', 'Vienna', 'AT', 'Vienna', '', '', 't', 12, 'food city', 2, 1, 'market', '🎄', ''),
 ('praguexmas', 'Prague Christmas markets', 'Prague', 'CZ', 'Prague', '', '', 't', 12, 'food city', 1, 1, 'market', '🎄', ''),
 ('monaco', 'Monaco Grand Prix', 'Monaco', 'MC', (43.738, 7.425), '2027-06-04', '2027-06-06', 'c', 0, 'sport beach', 3, 1, 'f1', '🏎️', ''),
 ('portugalgp', 'Portuguese Grand Prix', 'Portimão', 'PT', 'Portimão', '2027-06-18', '2027-06-20', 'c', 0, 'sport beach', 2, 1, 'f1', '🏎️', ''),
 ('spa', 'Belgian Grand Prix', 'Spa', 'BE', (50.437, 5.971), '2027-07-23', '2027-07-25', 'c', 0, 'sport nature', 2, 1, 'f1', '🏎️', ''),
 ('clfinal', 'Champions League final', 'Madrid', 'ES', 'Madrid', '2027-06-05', '2027-06-05', 'c', 0, 'sport city', 3, 1, 'football', '⚽', ''),
 ('ryder', 'Ryder Cup', 'Adare', 'IE', (52.564, -8.790), '2027-09-17', '2027-09-19', 'c', 0, 'sport', 3, 1, 'golf', '⛳', ''),
 # ---- US
 ('coachella', 'Coachella', 'Indio', 'US', 'Indio', '2027-04-09', '2027-04-11', 'c', 0, 'fest urban', 3, 0, 'fest', '🌴', 'coach'),
 ('stagecoach', 'Stagecoach', 'Indio', 'US', 'Indio', '2027-04-23', '2027-04-25', 'c', 0, 'fest', 3, 0, 'fest', '🤠', ''),
 ('ultramiami', 'Ultra Music Festival', 'Miami', 'US', 'Miami', '2027-03-26', '2027-03-28', 'c', 0, 'fest beach', 3, 0, 'fest', '🎧', ''),
 ('edc', 'EDC Las Vegas', 'Las Vegas', 'US', 'Las Vegas', '2027-05-14', '2027-05-16', 'c', 0, 'fest city', 3, 0, 'fest', '🎡', 'edc'),
 ('bottlerock', 'BottleRock Napa Valley', 'Napa', 'US', 'Napa', '2027-05-28', '2027-05-30', 'c', 0, 'fest food', 3, 0, 'fest', '🍷', ''),
 ('sxsw', 'SXSW', 'Austin', 'US', 'Austin', '2027-03-15', '2027-03-21', 'c', 0, 'fest city food', 2, 0, 'fest', '🎤', ''),
 ('acl', 'Austin City Limits', 'Austin', 'US', 'Austin', '2027-10-01', '2027-10-03', 'c', 0, 'fest', 2, 1, 'fest', '🎸', 'acl'),
 ('outsidelands', 'Outside Lands', 'San Francisco', 'US', 'San Francisco', '2027-08-06', '2027-08-08', 'c', 0, 'fest food city', 3, 0, 'fest', '🌁', ''),
 ('essence', 'ESSENCE Festival of Culture', 'Atlanta', 'US', 'Atlanta', '2027-07-01', '2027-07-04', 'c', 0, 'urban fest food', 2, 1, 'fest', '✊🏾', ''),
 ('onyx', 'ONYXFEST', 'New Orleans', 'US', 'New Orleans', '', '', 't', 7, 'urban fest food', 2, 1, 'fest', '🎺', ''),
 ('lolla', 'Lollapalooza', 'Chicago', 'US', 'Chicago', '', '', 't', 7, 'fest urban city', 2, 0, 'fest', '🎤', ''),
 ('govball', 'Governors Ball', 'New York', 'US', 'New York City', '', '', 't', 6, 'fest urban city', 3, 0, 'fest', '🗽', ''),
 ('miamigp', 'Miami Grand Prix', 'Miami', 'US', 'Miami', '2027-04-30', '2027-05-02', 'c', 0, 'sport beach', 3, 1, 'f1', '🏎️', ''),
 ('vegasgp', 'Las Vegas Grand Prix', 'Las Vegas', 'US', 'Las Vegas', '2027-11-18', '2027-11-20', 'c', 0, 'sport city', 3, 0, 'f1', '🏎️', ''),
 ('cota', 'United States Grand Prix', 'Austin', 'US', 'Austin', '2027-10-22', '2027-10-24', 'c', 0, 'sport', 3, 1, 'f1', '🏎️', ''),
 ('usopen', 'US Open tennis', 'New York', 'US', 'New York City', '2027-08-29', '2027-09-12', 'c', 0, 'sport city', 3, 1, 'tennis', '🎾', ''),
 ('mardigras', 'Mardi Gras', 'New Orleans', 'US', 'New Orleans', '2027-02-09', '2027-02-09', 'u', 0, 'fest food city urban', 2, 1, 'carnival', '🎭', ''),
 ('labordaycarnival', 'West Indian Day Parade', 'New York', 'US', 'New York City', '2027-09-06', '2027-09-06', 'u', 0, 'urban food', 2, 1, 'carnival', '💃', ''),
 ('nycmarathon', 'New York City Marathon', 'New York', 'US', 'New York City', '2027-11-07', '2027-11-07', 'u', 0, 'sport city', 3, 1, 'marathon', '🏃', ''),
 ('thanksgiving', 'Macy’s Thanksgiving Day Parade', 'New York', 'US', 'New York City', '2027-11-25', '2027-11-25', 'u', 0, 'city', 3, 1, 'parade', '🎈', ''),
]

# id, place shown, country, lookup or (lat, lon), best months, vibes, cost, family, kind, emoji, nights
G = [
 ('lisbon', 'Lisbon', 'PT', 'Lisbon', [3,4,5,6,9,10], 'city food beach urban', 2, 1, 'city', '🌇', 3),
 ('barcelona', 'Barcelona', 'ES', 'Barcelona', [4,5,6,9,10], 'city beach food', 2, 1, 'city', '🏖️', 3),
 ('madrid', 'Madrid', 'ES', 'Madrid', [3,4,5,9,10,11], 'city food', 2, 1, 'city', '🍷', 3),
 ('seville', 'Seville', 'ES', 'Seville', [3,4,5,10,11], 'food city', 2, 1, 'food', '💃', 3),
 ('ibiza', 'Ibiza', 'ES', (38.909, 1.432), [6,7,8,9], 'beach city fest', 3, 0, 'party', '🎧', 4),
 ('mallorca', 'Mallorca', 'ES', 'Palma', [5,6,7,8,9,10], 'beach', 2, 1, 'beach', '🏝️', 5),
 ('tenerife', 'Tenerife', 'ES', (28.080, -16.730), [1,2,3,11,12], 'beach nature', 2, 1, 'sun', '☀️', 5),
 ('algarve', 'Algarve', 'PT', 'Albufeira', [5,6,7,8,9,10], 'beach', 2, 1, 'beach', '🏖️', 5),
 ('paris', 'Paris', 'FR', 'Paris', [4,5,6,9,10,12], 'city food urban', 2, 1, 'city', '🥐', 3),
 ('nice', 'Nice', 'FR', 'Nice', [5,6,7,8,9], 'beach city', 3, 1, 'beach', '🌊', 4),
 ('amsterdam', 'Amsterdam', 'NL', 'Amsterdam', [4,5,9], 'city', 2, 1, 'city', '🚲', 3),
 ('berlin', 'Berlin', 'DE', 'Berlin', [5,6,7,8,9], 'city urban fest', 2, 0, 'nightlife', '🌃', 3),
 ('prague', 'Prague', 'CZ', 'Prague', [4,5,6,9,10], 'city food', 1, 1, 'city', '🏰', 3),
 ('budapest', 'Budapest', 'HU', 'Budapest', [4,5,6,9,10], 'city food', 1, 1, 'city', '♨️', 3),
 ('krakow', 'Kraków', 'PL', 'Krakow', [4,5,6,9], 'city food', 1, 1, 'city', '🥟', 3),
 ('vienna', 'Vienna', 'AT', 'Vienna', [4,5,6,9], 'city food', 2, 1, 'city', '🎻', 3),
 ('rome', 'Rome', 'IT', 'Rome', [3,4,5,6,9,10], 'food city', 2, 1, 'food', '🍝', 3),
 ('florence', 'Florence', 'IT', 'Florence', [4,5,6,9,10], 'food city', 2, 1, 'food', '🍷', 3),
 ('amalfi', 'Amalfi Coast', 'IT', (40.628, 14.485), [5,6,7,8,9], 'beach food', 3, 1, 'beach', '🍋', 4),
 ('dubrovnik', 'Dubrovnik', 'HR', 'Dubrovnik', [5,6,9], 'beach city', 2, 1, 'beach', '🏰', 4),
 ('athens', 'Athens', 'GR', 'Athens', [4,5,6,9,10], 'city food beach', 2, 1, 'city', '🏛️', 3),
 ('mykonos', 'Mykonos', 'GR', (37.446, 25.329), [6,7,8,9], 'beach city fest', 3, 0, 'party', '🍸', 4),
 ('santorini', 'Santorini', 'GR', (36.417, 25.432), [5,6,9,10], 'beach food', 3, 1, 'beach', '🌅', 4),
 ('copenhagen', 'Copenhagen', 'DK', 'Copenhagen', [5,6,7,8], 'city food', 3, 1, 'food', '🚲', 3),
 ('reykjavik', 'Iceland', 'IS', (64.146, -21.943), [2,3,6,7,8], 'nature', 3, 1, 'nature', '🌌', 4),
 ('interlaken', 'Interlaken', 'CH', (46.686, 7.863), [6,7,8,9], 'nature', 3, 1, 'nature', '🏔️', 4),
 ('chamonix', 'Chamonix', 'FR', (45.924, 6.869), [1,2,3], 'nature sport', 3, 1, 'ski', '⛷️', 5),
 ('lapland', 'Rovaniemi, Lapland', 'FI', (66.503, 25.729), [12], 'nature', 3, 1, 'santa', '🎅', 4),
 ('dublin', 'Dublin', 'IE', 'Dublin', [4,5,6,7,8,9], 'city food', 2, 1, 'city', '🍀', 3),
 ('edinburgh', 'Edinburgh', 'GB', 'Edinburgh', [5,6,7,9,12], 'city nature', 2, 1, 'city', '🏰', 3),
 ('lakes', 'Lake District', 'GB', (54.600, -3.130), [5,6,7,8,9], 'nature', 1, 1, 'nature', '⛰️', 3),
 ('cornwall', 'Cornwall', 'GB', (50.212, -5.480), [6,7,8,9], 'beach nature', 2, 1, 'beach', '🌊', 4),
 ('istanbul', 'Istanbul', 'TR', 'Istanbul', [4,5,9,10], 'food city', 1, 1, 'food', '🕌', 4),
 ('disneyparis', 'Disneyland Paris', 'FR', (48.872, 2.776), [4,5,6,7,8,10,12], 'city', 3, 1, 'family', '🏰', 3),
 ('nyc', 'New York', 'US', 'New York City', [4,5,6,9,10,12], 'city food urban', 3, 1, 'city', '🗽', 5),
 ('miami', 'Miami', 'US', 'Miami', [1,2,3,4,11,12], 'beach city urban', 3, 1, 'beach', '🌴', 5),
 ('vegas', 'Las Vegas', 'US', 'Las Vegas', [3,4,5,10,11], 'city', 3, 0, 'nightlife', '🎰', 4),
 ('la', 'Los Angeles', 'US', 'Los Angeles', [4,5,6,9,10], 'city beach', 3, 1, 'city', '🌴', 5),
 ('nola', 'New Orleans', 'US', 'New Orleans', [3,4,5,10,11], 'food urban city', 2, 1, 'food', '🎷', 4),
 ('atlanta', 'Atlanta', 'US', 'Atlanta', [4,5,6,9,10], 'urban city food', 2, 1, 'city', '🍑', 4),
 ('nashville', 'Nashville', 'US', 'Nashville', [4,5,6,9,10], 'city fest', 2, 1, 'city', '🎸', 4),
 ('orlando', 'Orlando', 'US', 'Orlando', [2,3,4,10,11], 'city', 3, 1, 'family', '🎢', 7),
 ('chicago', 'Chicago', 'US', 'Chicago', [5,6,7,8,9], 'city food', 2, 1, 'city', '🌆', 4),
 ('denver', 'Denver & the Rockies', 'US', 'Denver', [6,7,8,9], 'nature', 2, 1, 'nature', '🏔️', 5),
 ('dc', 'Washington, D.C.', 'US', (38.895, -77.036), [3,4,5,9,10], 'city food', 2, 1, 'city', '🏛️', 3),
 ('boston', 'Boston', 'US', (42.360, -71.059), [5,6,9,10], 'city food', 3, 1, 'city', '🦞', 3),
 ('philly', 'Philadelphia', 'US', (39.953, -75.164), [4,5,6,9,10], 'food city', 1, 1, 'food', '🔔', 2),
 ('sandiego', 'San Diego', 'US', (32.716, -117.161), [4,5,6,7,8,9,10], 'beach city', 2, 1, 'beach', '🌊', 4),
 ('sf', 'San Francisco', 'US', (37.775, -122.419), [5,9,10], 'city food', 3, 1, 'city', '🌉', 4),
 ('seattle', 'Seattle', 'US', (47.606, -122.332), [6,7,8,9], 'city nature food', 3, 1, 'city', '🌲', 4),
 ('grandcanyon', 'Grand Canyon', 'US', (36.106, -112.113), [4,5,9,10], 'nature', 2, 1, 'nature', '🏜️', 3),
 ('yellowstone', 'Yellowstone', 'US', (44.428, -110.588), [6,7,8,9], 'nature', 2, 1, 'nature', '🦬', 5),
 ('yosemite', 'Yosemite', 'US', (37.865, -119.538), [5,6,7,8,9,10], 'nature', 2, 1, 'nature', '🏞️', 3),
 ('smokies', 'Great Smoky Mountains', 'US', (35.714, -83.510), [5,6,9,10], 'nature', 1, 1, 'nature', '🌄', 3),
 ('outerbanks', 'Outer Banks', 'US', (35.558, -75.467), [6,7,8,9], 'beach nature', 2, 1, 'beach', '🏖️', 5),
 ('capecod', 'Cape Cod', 'US', (41.668, -70.296), [6,7,8,9], 'beach food', 2, 1, 'beach', '🦞', 4),
 ('keywest', 'Florida Keys', 'US', (24.555, -81.780), [1,2,3,4,11,12], 'beach', 3, 1, 'beach', '🐠', 4),
 ('charleston', 'Charleston', 'US', (32.776, -79.931), [3,4,5,10,11], 'food city beach', 2, 1, 'food', '🌳', 3),
 ('palmsprings', 'Palm Springs', 'US', (33.830, -116.545), [1,2,3,4,10,11,12], 'beach nature', 2, 0, 'sun', '🌵', 3),
 ('sanjuan', 'San Juan', 'PR', (18.466, -66.106), [1,2,3,4,12], 'beach food urban', 2, 1, 'beach', '🌺', 5),
 ('hawaii', 'Hawaii', 'US', (21.307, -157.858), [1,2,3,4,5,9,10,11], 'beach nature', 3, 1, 'beach', '🌺', 7),
 ('porto', 'Porto', 'PT', 'Porto', [4,5,6,9,10], 'food city', 1, 1, 'food', '🍷', 3),
 ('valencia', 'Valencia', 'ES', 'Valencia', [4,5,6,9,10], 'beach food city', 1, 1, 'beach', '🥘', 3),
 ('naples', 'Naples', 'IT', 'Naples', [4,5,6,9,10], 'food city', 1, 1, 'food', '🍕', 3),
 ('joshuatree', 'Joshua Tree', 'US', (34.135, -116.313), [2,3,4,10,11], 'nature', 1, 1, 'nature', '🌵', 2),
 ('santabarbara', 'Santa Barbara', 'US', (34.420, -119.698), [4,5,6,7,8,9,10], 'beach food', 2, 1, 'beach', '🌊', 3),
 ('malaga', 'Málaga', 'ES', (36.721, -4.421), [3,4,5,6,9,10], 'beach food city', 1, 1, 'beach', '🌞', 4),
 ('marbella', 'Marbella', 'ES', (36.510, -4.883), [5,6,7,8,9], 'beach city', 3, 1, 'beach', '🍾', 4),
 ('granada', 'Granada', 'ES', (37.177, -3.599), [3,4,5,10,11], 'food city', 1, 1, 'food', '🕌', 3),
 ('grancanaria', 'Gran Canaria', 'ES', (27.920, -15.547), [1,2,3,11,12], 'beach nature', 2, 1, 'sun', '☀️', 5),
 ('lanzarote', 'Lanzarote', 'ES', (28.963, -13.548), [1,2,3,4,10,11,12], 'beach nature', 2, 1, 'sun', '🌋', 5),
 ('madeira', 'Madeira', 'PT', (32.651, -16.909), [3,4,5,6,9,10], 'nature beach', 2, 1, 'nature', '🌺', 5),
 ('azores', 'Azores', 'PT', (37.741, -25.668), [5,6,7,8,9], 'nature', 2, 1, 'nature', '🐋', 5),
 ('sicily', 'Sicily', 'IT', (38.116, 13.361), [4,5,6,9,10], 'food beach', 2, 1, 'food', '🍋', 5),
 ('sardinia', 'Sardinia', 'IT', (39.224, 9.122), [5,6,7,8,9], 'beach', 2, 1, 'beach', '🏝️', 5),
 ('como', 'Lake Como', 'IT', (45.987, 9.261), [4,5,6,9], 'nature food', 3, 1, 'nature', '⛵', 3),
 ('puglia', 'Puglia', 'IT', (40.996, 17.218), [5,6,7,8,9], 'beach food', 2, 1, 'beach', '🫒', 5),
 ('cinqueterre', 'Cinque Terre', 'IT', (44.135, 9.684), [4,5,6,9], 'nature food', 2, 1, 'nature', '🌊', 3),
 ('dolomites', 'Dolomites', 'IT', (46.540, 12.136), [1,2,3,6,7,8,9], 'nature sport', 3, 1, 'nature', '🏔️', 4),
 ('provence', 'Provence', 'FR', (43.949, 4.806), [5,6,7,9], 'food nature', 2, 1, 'food', '💜', 4),
 ('lyon', 'Lyon', 'FR', (45.764, 4.836), [4,5,6,9,10,12], 'food city', 2, 1, 'food', '🧀', 3),
 ('bordeaux', 'Bordeaux', 'FR', (44.838, -0.579), [5,6,9,10], 'food city', 2, 1, 'food', '🍷', 3),
 ('bruges', 'Bruges', 'BE', (51.209, 3.225), [4,5,6,9,12], 'city food', 2, 1, 'city', '🧇', 2),
 ('bled', 'Lake Bled', 'SI', (46.368, 14.114), [5,6,7,8,9], 'nature', 1, 1, 'nature', '🏞️', 3),
 ('kotor', 'Kotor', 'ME', (42.425, 18.771), [5,6,9,10], 'beach nature', 1, 1, 'beach', '⛰️', 4),
 ('ksamil', 'Albanian Riviera', 'AL', (39.767, 19.999), [6,7,8,9], 'beach', 1, 1, 'beach', '🏖️', 5),
 ('malta', 'Malta', 'MT', (35.899, 14.514), [4,5,6,9,10], 'beach city', 2, 1, 'beach', '⛵', 4),
 ('cyprus', 'Cyprus', 'CY', (34.917, 33.636), [4,5,6,9,10,11], 'beach', 2, 1, 'beach', '☀️', 5),
 ('crete', 'Crete', 'GR', (35.339, 25.144), [5,6,9,10], 'beach nature food', 2, 1, 'beach', '🏛️', 5),
 ('corfu', 'Corfu', 'GR', (39.624, 19.922), [5,6,9], 'beach', 2, 1, 'beach', '🌊', 5),
 ('antalya', 'Antalya', 'TR', (36.897, 30.713), [5,6,9,10], 'beach', 1, 1, 'beach', '🏖️', 5),
 ('bodrum', 'Bodrum', 'TR', (37.035, 27.430), [6,7,8,9], 'beach city', 2, 1, 'beach', '🍸', 4),
 ('fjords', 'Norwegian fjords', 'NO', (60.392, 5.322), [5,6,7,8], 'nature', 3, 1, 'nature', '🛶', 4),
 ('tromso', 'Tromsø', 'NO', (69.649, 18.956), [1,2,3,11], 'nature', 3, 1, 'nature', '🌌', 4),
 ('stockholm', 'Stockholm', 'SE', (59.329, 18.069), [5,6,7,8], 'city food', 3, 1, 'city', '🛥️', 3),
 ('salzburg', 'Salzburg', 'AT', (47.809, 13.055), [5,6,9,12], 'city nature', 2, 1, 'city', '🎼', 3),
 ('tallinn', 'Tallinn', 'EE', (59.437, 24.754), [5,6,7,8,12], 'city food', 1, 1, 'city', '🏰', 3),
 ('riga', 'Riga', 'LV', (56.950, 24.105), [5,6,7,8], 'city food', 1, 1, 'city', '⛪', 3),
 ('hamburg', 'Hamburg', 'DE', (53.551, 9.994), [5,6,7,8,9], 'city food', 2, 1, 'city', '⚓', 3),
 ('munich', 'Munich', 'DE', (48.137, 11.575), [5,6,7,12], 'city food', 2, 1, 'city', '🥨', 3),
 ('skye', 'Isle of Skye', 'GB', (57.412, -6.196), [5,6,7,8,9], 'nature', 2, 1, 'nature', '🏞️', 4),
 ('bath', 'Bath', 'GB', (51.381, -2.359), [4,5,6,9,12], 'city food', 2, 1, 'city', '♨️', 2),
 ('manchester', 'Manchester', 'GB', (53.481, -2.237), [3,4,5,6,9,10,11], 'city urban food', 1, 0, 'nightlife', '🐝', 2),
 ('liverpool', 'Liverpool', 'GB', (53.408, -2.991), [4,5,6,7,8,9], 'city fest', 1, 1, 'city', '🎸', 2),
 ('brighton', 'Brighton', 'GB', (50.822, -0.137), [5,6,7,8,9], 'beach city', 1, 1, 'beach', '🎡', 2),
 ('snowdonia', 'Snowdonia', 'GB', (53.068, -4.076), [5,6,7,8,9], 'nature', 1, 1, 'nature', '⛰️', 3),
 ('cotswolds', 'Cotswolds', 'GB', (51.833, -1.833), [5,6,7,9,10], 'food nature', 2, 1, 'food', '🏡', 2),
 ('york', 'York', 'GB', (53.960, -1.082), [4,5,6,9,12], 'city food', 1, 1, 'city', '🏰', 2),
 ('belfast', 'Belfast & Giant’s Causeway', 'GB', (54.597, -5.930), [5,6,7,8,9], 'city nature', 1, 1, 'city', '🌊', 3),
 ('galway', 'Galway', 'IE', (53.271, -9.057), [5,6,7,8,9], 'nature food city', 2, 1, 'nature', '🎻', 3),
 ('austin', 'Austin', 'US', (30.267, -97.743), [3,4,5,10,11], 'city food fest', 2, 1, 'city', '🤠', 4),
 ('houston', 'Houston', 'US', (29.760, -95.370), [3,4,10,11], 'urban food city', 2, 1, 'food', '🚀', 3),
 ('sedona', 'Sedona', 'US', (34.870, -111.761), [3,4,5,9,10,11], 'nature', 2, 1, 'nature', '🏜️', 3),
 ('bigsur', 'Big Sur', 'US', (36.270, -121.807), [4,5,6,9,10], 'nature', 2, 1, 'nature', '🌊', 3),
 ('portland', 'Portland', 'US', (45.515, -122.679), [6,7,8,9], 'food city nature', 2, 1, 'food', '🌲', 3),
 ('napa', 'Napa Valley', 'US', (38.297, -122.286), [5,6,9,10], 'food', 3, 0, 'food', '🍷', 3),
 ('savannah', 'Savannah', 'US', (32.081, -81.091), [3,4,5,10,11], 'food city', 2, 1, 'food', '🌳', 3),
 ('aspen', 'Aspen', 'US', (39.191, -106.818), [1,2,3,12], 'nature sport', 3, 1, 'ski', '⛷️', 5),
 ('tahoe', 'Lake Tahoe', 'US', (39.096, -120.032), [1,2,3,7,8], 'nature sport', 2, 1, 'nature', '🏔️', 4),
]

out = {'year': 2027, 'checked': '2026-12-20', 'events': [], 'trips': []}
for (i, n, p, cc, look, s, e, st, m, v, c, f, k, em, x) in E:
    lat, lon = where(look if isinstance(look, str) else None, cc, look if isinstance(look, tuple) else None)
    ev = {'id': i, 'n': n, 'p': p, 'cc': cc, 'lat': round(lat, 3), 'lon': round(lon, 3), 'st': st, 'v': v.split(), 'c': c, 'f': f, 'k': k, 'em': em}
    if s: ev['s'], ev['e'] = s, e
    else: ev['m'] = m
    if x: ev['x'] = x
    out['events'].append(ev)
for (i, p, cc, look, ms, v, c, f, k, em, nights) in G:
    lat, lon = where(look if isinstance(look, str) else None, cc, look if isinstance(look, tuple) else None)
    out['trips'].append({'id': i, 'p': p, 'cc': cc, 'lat': round(lat, 3), 'lon': round(lon, 3), 'ms': ms, 'v': v.split(), 'c': c, 'f': f, 'k': k, 'em': em, 'nt': nights})

ids = [x['id'] for x in out['events'] + out['trips']]
assert len(ids) == len(set(ids)), 'duplicate id'
if missing:
    print('MISSING', missing); sys.exit(1)
json.dump(out, open(os.path.join(ROOT, 'site-plan/plan-2027.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
open(os.path.join(ROOT, 'site-plan/plan-data.js'), 'w').write('/* checked trip ideas for 2027 (built by prep/plan_data.py) */\nwindow.PLAN_DATA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
print('events', len(out['events']), 'trips', len(out['trips']), 'bytes', os.path.getsize(os.path.join(ROOT, 'site-plan/plan-2027.json')))
from collections import Counter
print(Counter(s for x in out['events'] for s in x['v']))
print('status', Counter(x['st'] for x in out['events']))
