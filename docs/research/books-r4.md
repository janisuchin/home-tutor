# Reading list round 4: country-native books

Research notes for `content/books.json` (round 4). The list grew from 293 to 389 books: **96 new books**, and every book (old and new) now has a `countries` field.

## Counts per country and band (after this round)

Books are counted when `countries` contains the code. ARAB means AE or any other Arab League country (SA, EG, JO, LB, SY, PS, IQ, KW, QA, BH, OM, YE, MA, DZ, TN, LY, SD).

| Target | 3-5 | 6-8 | 9-11 | 12-14 | 15-17 | min |
|---|---|---|---|---|---|---|
| IN | 9 | 15 | 14 | 8 | 12 | 5 |
| ARAB | 5 | 7 | 5 | 5 | 6 | 5 |
| GB | 9 | 9 | 18 | 11 | 8 | 3 |
| US | 38 | 54 | 30 | 22 | 14 | 3 |
| PK | 3 | 3 | 3 | 3 | 3 | 3 |
| PH | 3 | 4 | 3 | 3 | 4 | 3 |
| NG | 4 | 4 | 5 | 4 | 4 | 3 |
| KE | 4 | 3 | 3 | 3 | 4 | 3 |
| ZA | 3 | 4 | 4 | 3 | 3 | 3 |
| BR | 3 | 3 | 3 | 3 | 3 | 3 |

All 50 targets are met (India and the Arab world at least 5 per band; the other eight countries at least 3 per band).

## How `countries` was set

- New books: the author's country or nationality, plus the main setting when it differs (for example Journey to the River Sea: GB, BR).
- Existing books: derived from `origin`, then corrected by hand where the setting is a different country, for example Handa's Surprise (GB, KE), The Librarian of Basra (US, IQ), Mukand and Riaz (IN, PK), The Jungle Book (GB, IN), The Day of Ahmed's Secret (US, EG), Sitti's Secrets (US, PS), Stepping Stones (CA, SY), Other Words for Home (US, SY), The Breadwinner (CA, AF), Born Free (AT, KE).
- Judgement calls the lead may want to check:
  - The Alchemist: BR, MA, EG (most of the story takes place in Tangier, the Sahara and Egypt), so it counts for the Arab world at 15-17.
  - A Long Walk to Water: US, SS (South Sudan), not SD, so it does not count for the Arab world.
  - Rukhsana Khan's picture books: CA, PK (Pakistan-born Canadian author; the books are set in Pakistan).
  - Heritage authors (for example Pam Muñoz Ryan, Jhumpa Lahiri) get the heritage country only when the book is set there.

## Verification

- Every new book was checked against the Open Library search API (title plus author; the work key, title and authors come straight from the result). The result's `olTitle`/`olAuthors` are stored in `verify`.
- **No national library or publisher pages were needed.** All 96 new books use `source: "openlibrary"`.
- Ajwan (Noura Al Noman): Open Library only has the Arabic edition (Dar Nahdet Misr, 2012, ISBN 9789771445395), filed under the transliterated name Nūrah Aḥmad Nūmān. It is listed with `languages: ["ar"]`.
- Janus Silang: the work key is the 2023 English edition (Janus Silang and the Monster of Tabon); the Tagalog original is from 2014.

### Year corrections (catalogue year kept in `verify.olYear`)

| Book | year used | Open Library year | Reason |
|---|---|---|---|
| Palace Walk | 1956 | 1960 | Arabic original 1956-57; catalogue date is a later edition |
| The Days | 1929 | 1997 | vol. 1 published as a book in 1929; catalogue date is the AUC Press combined translation |
| The Travels of Ibn Battutah | 2002 | 2016 | Picador abridged edition first published 2002 |
| Malala, a Brave Girl from Pakistan / Iqbal, a Brave Boy from Pakistan | 2014 | 1780 | catalogue date plainly wrong |
| The Monkey and the Turtle | 1889 | 2003 | Rizal's version published 1889; catalogue date is the Adarna picture-book edition |
| Filipino Children's Favorite Stories | 2000 | 1920 | catalogue date plainly wrong (Tuttle, 2000) |
| Bone Talk | 2018 | 2019 | UK first edition 2018 |
| Janus Silang and the Monster of Tabon | 2014 | 2023 | Tagalog original 2014; catalogue work is the 2023 English edition |
| Florante at Laura | 1838 | 1982 | poem first published 1838 |
| Noli Me Tangere | 1887 | 1902 | Spanish original 1887 |
| El Filibusterismo | 1891 | 1900 | Spanish original 1891 |
| Jamela's Dress | 1999 | 1972 | catalogue date plainly wrong (first published 1999) |
| Cry, the Beloved Country | 1948 | 1940 | first published 1948 |
| My Sweet Orange Tree | 1968 | 1970 | Portuguese original 1968; English 1970 |
| Pelé: The Autobiography | 2006 | 2008 | first published 2006 |
| The Lost World | 1912 | 1900 | first published 1912 |
| Child of the Dark: The Diary of Carolina Maria de Jesus | 1960 | 1962 | Portuguese original (Quarto de Despejo) 1960 |


### Other corrections to existing books

- Owl Babies: `origin` changed from "Ireland" to "United Kingdom (Northern Ireland)". Martin Waddell is from Northern Ireland, so `countries` is GB.

## Free reads

- Project Gutenberg was down for maintenance during this round, so only two new `freeRead` links were added, both checked another way:
  - The Arabian Nights Entertainments (Lang): gutenberg.org/ebooks/128, confirmed through the Gutendex catalogue API.
  - The Lost World (Doyle): gutenberg.org/ebooks/139, from the Project Gutenberg id on the Open Library record (Standard Ebooks also has it).
- Likely public-domain texts to add later, once Gutenberg is back and the ebook pages can be checked: Philippine Folk Tales (Cole, 1916), Noli Me Tangere as The Social Cancer and El Filibusterismo as The Reign of Greed (Derbyshire translations), Filipino Popular Tales (Fansler), and Dom Casmurro (in Portuguese).
- No StoryWeaver or African Storybook titles were added this round. They would be a good next step for Kenya, South Africa and Nigeria at 3-8, verified with `source: "publisher"` and the story page URL.

## Candidates dropped (not found on Open Library, or doubtful)

- The Arabic Quilt (Aya Khalil), The Amazing Discoveries of Ibn Sina and The Servant (Fatima Sharafeddine), A Long Pitch Home (Natalie Dias Lorenzi), Carnavalia! (Rachel Isadora), Naku, Nakuu, Nakuuu! (Nanoy Rafael), Ang Alamat ng Ampalaya (Augie Rivera): not found on Open Library.
- My Own Special Way (Mithaa Al Khayyat): the Open Library record (OL17507167W) names a different author, so it was left out.
- Thanks for the Sunshine (Jalal Luqman): on Open Library, but I could not confirm it is a children's book.

## Content and age notes for review

- Shabanu (12-14): child betrothal to an older man and a beating. It is a Newbery Honor book that is widely taught at 12-14, and it has a content note. Move it to 15-17 if you prefer.
- Reinações de Narizinho (9-11) and The Lost World (12-14) have dated racist passages; both have content notes.
- Escape from Aleppo (12-14) and Silent Music (6-8) touch on recent wars. They were chosen because they focus on children and families, not on taking sides; both have content notes.
- The Power of One (15-17) has bullying, racist violence and strong language; it has a content note.

## New books by region

### UAE and the Arab world (21)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | I Love My Dad's Long Beard | Maitha Al-Khayat | 2009 | AE | /works/OL29837168W |
| 3-5 | The Sandwich Swap | Queen Rania Al Abdullah with Kelly DiPucchio | 2010 | JO, US | /works/OL19658192W |
| 3-5 | Time to Pray | Maha Addasi | 2010 | JO, US | /works/OL19942661W |
| 3-5 | The White Nights of Ramadan | Maha Addasi | 2017 | KW, US | /works/OL20200024W |
| 6-8 | Goha the Wise Fool | Denys Johnson-Davies | 2005 | EG, GB | /works/OL16056698W |
| 6-8 | Traveling Man: The Journey of Ibn Battuta, 1325-1354 | James Rumford | 2001 | US, MA | /works/OL2645688W |
| 6-8 | Silent Music: A Story of Baghdad | James Rumford | 2008 | US, IQ | /works/OL2645679W |
| 3-5 | Sitti and the Cats: A Tale of Friendship | Sally Bahous | 1990 | PS, US | /works/OL8889662W |
| 9-11 | The Turtle of Oman | Naomi Shihab Nye | 2014 | OM, US | /works/OL17054353W |
| 9-11 | The Arabian Nights Entertainments | Andrew Lang | 1898 | GB, IQ | /works/OL29464513W |
| 9-11 | One Thousand and One Arabian Nights | Geraldine McCaughrean | 1982 | GB, IQ | /works/OL166644W |
| 9-11 | The Amazing Travels of Ibn Battuta | Fatima Sharafeddine | 2014 | LB, MA | /works/OL19864626W |
| 9-11 | Saladin: Noble Prince of Islam | Diane Stanley | 2002 | US, EG, SY | /works/OL98360W |
| 12-14 | Kalila and Dimna: Tales for Kings and Commoners | Ramsay Wood | 1980 | GB, IQ | /works/OL5260375W |
| 12-14 | Escape from Aleppo | N. H. Senzai | 2018 | US, SY | /works/OL19730112W |
| 12-14 | Ajwan | Noura Al Noman | 2012 | AE | /works/OL32858642W |
| 12-14 | Zayed: Man Who Built a Nation | Graeme H. Wilson | 2013 | AE, GB | /works/OL22909789W |
| 15-17 | Palace Walk | Naguib Mahfouz | 1956 | EG | /works/OL1599742W |
| 15-17 | The Days | Taha Hussein | 1929 | EG | /works/OL340042W |
| 15-17 | The Travels of Ibn Battutah | Ibn Battutah, edited by Tim Mackintosh-Smith | 2002 | MA, GB | /works/OL17752186W |
| 15-17 | Arabian Sands | Wilfred Thesiger | 1959 | GB, SA, OM, AE | /works/OL2880104W |

### Pakistan (11)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | Silly Chicken | Rukhsana Khan | 2005 | CA, PK | /works/OL859253W |
| 3-5 | King for a Day | Rukhsana Khan | 2014 | CA, PK | /works/OL19665351W |
| 3-5 | Ruler of the Courtyard | Rukhsana Khan | 2003 | CA, PK | /works/OL859252W |
| 6-8 | Malala, a Brave Girl from Pakistan / Iqbal, a Brave Boy from Pakistan | Jeanette Winter | 2014 | US, PK | /works/OL17138570W |
| 9-11 | The Night Diary | Veera Hiranandani | 2018 | US, PK, IN | /works/OL19666136W |
| 9-11 | Iqbal | Francesco D'Adamo | 2001 | IT, PK | /works/OL16027483W |
| 9-11 | Amal Unbound | Aisha Saeed | 2018 | US, PK | /works/OL19748516W |
| 12-14 | Shabanu: Daughter of the Wind | Suzanne Fisher Staples | 1989 | US, PK | /works/OL115618W |
| 15-17 | Abdul Sattar Edhi: An Autobiography (A Mirror to the Blind) | Abdul Sattar Edhi | 1996 | PK | /works/OL2608635W |
| 15-17 | Jinnah of Pakistan | Stanley Wolpert | 1984 | US, PK | /works/OL8002994W |
| 15-17 | The Wandering Falcon | Jamil Ahmad | 2011 | PK | /works/OL15948681W |

### Philippines (18)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | The Monkey and the Turtle | José Rizal | 1889 | PH | /works/OL20111002W |
| 3-5 | The Turtle and the Monkey | Paul Galdone | 1983 | US, PH | /works/OL5098883W |
| 3-5 | Cora Cooks Pancit | Dorina K. Lazo Gilmore | 2009 | US, PH | /works/OL13648874W |
| 6-8 | Abadeha: The Philippine Cinderella | Myrna J. de la Paz | 1991 | PH, US | /works/OL8902457W |
| 6-8 | Filipino Children's Favorite Stories | Liana Romulo | 2000 | PH | /works/OL5749327W |
| 6-8 | Pan de Sal Saves the Day | Norma Olizon-Chikiamco | 2009 | PH | /works/OL20216121W |
| 6-8 | The Mats | Francisco Arcellana | 1995 | PH | /works/OL1946024W |
| 9-11 | Philippine Folk Tales | Mabel Cook Cole | 1916 | US, PH | /works/OL7627293W |
| 9-11 | The Best of Lola Basyang | Severino Reyes | 1997 | PH | /works/OL1784098W |
| 9-11 | Bone Talk | Candy Gourlay | 2018 | GB, PH | /works/OL21861343W |
| 12-14 | Tall Story | Candy Gourlay | 2010 | GB, PH | /works/OL19635681W |
| 12-14 | Janus Silang and the Monster of Tabon | Edgar Calabia Samar | 2014 | PH | /works/OL34433545W |
| 12-14 | Florante at Laura | Francisco Balagtas | 1838 | PH | /works/OL15794139W |
| 15-17 | Noli Me Tangere | José Rizal | 1887 | PH | /works/OL1622789W |
| 15-17 | El Filibusterismo | José Rizal | 1891 | PH | /works/OL1622748W |
| 15-17 | The First Filipino | León María Guerrero | 1963 | PH | /works/OL7029866W |
| 15-17 | America Is in the Heart | Carlos Bulosan | 1946 | PH, US | /works/OL1622940W |
| 3-5 | Catch That Goat! | Polly Alakija | 2002 | NG, GB | /works/OL6208882W |

### Nigeria (12)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 6-8 | Too Small Tola | Atinuke | 2021 | NG | /works/OL24229237W |
| 6-8 | How the Leopard Got His Claws | Chinua Achebe | 1972 | NG | /works/OL891805W |
| 6-8 | Why the Sky Is Far Away: A Nigerian Folktale | Mary-Joan Gerson | 1974 | US, NG | /works/OL2957697W |
| 9-11 | Eze Goes to School | Onuora Nzekwu | 1963 | NG | /works/OL7028748W |
| 9-11 | Ikenga | Nnedi Okorafor | 2020 | NG, US | /works/OL20909270W |
| 9-11 | The Other Side of Truth | Beverley Naidoo | 2000 | GB, ZA, NG | /works/OL34966128W |
| 12-14 | Zahrah the Windseeker | Nnedi Okorafor | 2005 | NG, US | /works/OL5714075W |
| 12-14 | Without a Silver Spoon | Eddie Iroh | 1981 | NG | /works/OL5216948W |
| 12-14 | An African Night's Entertainment | Cyprian Ekwensi | 1962 | NG | /works/OL946920W |
| 15-17 | Aké: The Years of Childhood | Wole Soyinka | 1981 | NG | /works/OL15125395W |
| 15-17 | Arrow of God | Chinua Achebe | 1964 | NG | /works/OL891814W |
| 3-5 | Mama Panya's Pancakes: A Village Tale from Kenya | Mary and Rich Chamberlin | 2005 | US, KE | /works/OL5715298W |

### Kenya (10)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | Bringing the Rain to Kapiti Plain | Verna Aardema | 1981 | US, KE | /works/OL2654552W |
| 6-8 | Mama Miti: Wangari Maathai and the Trees of Kenya | Donna Jo Napoli | 2010 | US, KE | /works/OL14912147W |
| 9-11 | Njamba Nene and the Flying Bus | Ngũgĩ wa Thiongʼo | 1982 | KE | /works/OL2638773W |
| 9-11 | Wangari Maathai: The Woman Who Planted Millions of Trees | Franck Prévot | 2015 | FR, KE | /works/OL20000133W |
| 9-11 | Facing the Lion: Growing Up Maasai on the African Savanna | Joseph Lemasolai Lekuton | 2003 | KE | /works/OL6026544W |
| 12-14 | The Mzungu Boy | Meja Mwangi | 2005 | KE | /works/OL3830684W |
| 12-14 | Auma's Long Run | Eucabeth Odhiambo | 2017 | KE | /works/OL19713916W |
| 15-17 | The River and the Source | Margaret A. Ogola | 1994 | KE | /works/OL1013174W |
| 15-17 | Dreams in a Time of War: A Childhood Memoir | Ngũgĩ wa Thiongʼo | 2010 | KE | /works/OL15189963W |
| 3-5 | Jamela's Dress | Niki Daly | 1999 | ZA | /works/OL1842578W |

### South Africa (11)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | Abiyoyo | Pete Seeger | 1986 | US, ZA | /works/OL2632696W |
| 6-8 | The Herd Boy | Niki Daly | 2012 | ZA | /works/OL16571929W |
| 6-8 | The Day Gogo Went to Vote | Elinor Batezat Sisulu | 1996 | ZA | /works/OL3745166W |
| 6-8 | Nelson Mandela | Kadir Nelson | 2013 | US, ZA | /works/OL16695114W |
| 9-11 | The White Giraffe | Lauren St John | 2006 | GB, ZW, ZA | /works/OL11929035W |
| 9-11 | Nelson Mandela's Favorite African Folktales | Nelson Mandela (editor) | 2002 | ZA | /works/OL19163612W |
| 12-14 | Chain of Fire | Beverley Naidoo | 1989 | ZA, GB | /works/OL3285805W |
| 12-14 | Waiting for the Rain | Sheila Gordon | 1987 | ZA, US | /works/OL4461941W |
| 15-17 | Cry, the Beloved Country | Alan Paton | 1948 | ZA | /works/OL2384132W |
| 15-17 | The Power of One | Bryce Courtenay | 1989 | AU, ZA | /works/OL883475W |
| 3-5 | Nina Bonita | Ana Maria Machado | 1996 | BR | /works/OL1009306W |

### Brazil (13)

| Band | Title | Author | Year | countries | Open Library |
|---|---|---|---|---|---|
| 3-5 | Flicts | Ziraldo | 1969 | BR | /works/OL13682117W |
| 3-5 | The Great Kapok Tree: A Tale of the Amazon Rain Forest | Lynne Cherry | 1990 | US, BR | /works/OL2139888W |
| 6-8 | O Menino Maluquinho (The Nutty Boy) | Ziraldo | 1980 | BR | /works/OL1731328W |
| 6-8 | Pelé, King of Soccer / Pelé, el rey del fútbol | Monica Brown | 2009 | US, BR | /works/OL11675820W |
| 6-8 | How Night Came from the Sea: A Story from Brazil | Mary-Joan Gerson | 1994 | US, BR | /works/OL2957694W |
| 9-11 | Me in the Middle (Bisa Bia, Bisa Bel) | Ana Maria Machado | 1982 | BR | /works/OL1009255W |
| 9-11 | Journey to the River Sea | Eva Ibbotson | 2001 | GB, BR | /works/OL104419W |
| 9-11 | Reinações de Narizinho | Monteiro Lobato | 1931 | BR | /works/OL17887141W |
| 12-14 | My Sweet Orange Tree | José Mauro de Vasconcelos | 1968 | BR | /works/OL8968304W |
| 12-14 | Pelé: The Autobiography | Pelé | 2006 | BR | /works/OL33824629W |
| 12-14 | The Lost World | Arthur Conan Doyle | 1912 | GB, BR | /works/OL262460W |
| 15-17 | Dom Casmurro | Machado de Assis | 1899 | BR | /works/OL1003040W |
| 15-17 | Child of the Dark: The Diary of Carolina Maria de Jesus | Carolina Maria de Jesus | 1960 | BR | /works/OL10623266W |
