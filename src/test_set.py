"""The favorites test set: queries written from books Zoe has read, with the books each should find.

Rules that keep it honest:
- Expected books are chosen BEFORE running a query, so results can't shape the answer key.
- Every expected (title, author) pair is checked against books_clean.csv.
- This set is for evaluation only. It must never be used to train or tune a model.

Queries 1-13 are the original set from 03_experiments. Query 14 (the heist) was added later;
its expected books were named before it was first run.
"""

TEST_SET = [
    {"query": "a YA dystopia where a teenage girl fights for survival and rebels against a cruel government",
     "type": "broad",
     "expected": [("The Hunger Games", "Suzanne Collins"), ("Catching Fire", "Suzanne Collins"),
                  ("Mockingjay", "Suzanne Collins"), ("Red Queen", "Victoria Aveyard")]},
    {"query": "a light, swoony YA romance where girls compete to win a prince",
     "type": "specific",
     "expected": [("The Selection", "Kiera Cass"), ("The Elite", "Kiera Cass"), ("The One", "Kiera Cass")]},
    {"query": "a boy finds out he's a wizard and goes to a magical boarding school",
     "type": "specific",
     "expected": [("Harry Potter and the Sorcerer's Stone", "J.K. Rowling"),
                  ("Harry Potter and the Chamber of Secrets", "J.K. Rowling"),
                  ("Harry Potter and the Prisoner of Azkaban", "J.K. Rowling"),
                  ("Harry Potter and the Goblet of Fire", "J.K. Rowling"),
                  ("Harry Potter and the Order of the Phoenix", "J.K. Rowling"),
                  ("Harry Potter and the Half-Blood Prince", "J.K. Rowling"),
                  ("Harry Potter and the Deathly Hallows", "J.K. Rowling")]},
    {"query": "an epic YA fantasy inspired by West African mythology, about bringing magic back",
     "type": "specific",
     "expected": [("Children of Blood and Bone", "Tomi Adeyemi")]},
    {"query": "a quiet coming-of-age story about a teenage girl in a strict, religious household in Nigeria",
     "type": "specific",
     "expected": [("Purple Hibiscus", "Chimamanda Ngozi Adichie")]},
    {"query": "a Nigerian woman moves to America and navigates race, love, and identity",
     "type": "specific",
     "expected": [("Americanah", "Chimamanda Ngozi Adichie")]},
    {"query": "literary fiction set in Nigeria",
     "type": "broad",
     "expected": [("Purple Hibiscus", "Chimamanda Ngozi Adichie"), ("Americanah", "Chimamanda Ngozi Adichie"),
                  ("Half of a Yellow Sun", "Chimamanda Ngozi Adichie"), ("Things Fall Apart", "Chinua Achebe")]},
    {"query": "a dark psychological thriller with an unreliable narrator and a twist I won't see coming",
     "type": "broad",
     "expected": [("Gone Girl", "Gillian Flynn"), ("The Silent Patient", "Alex Michaelides"),
                  ("Verity", "Colleen Hoover"), ("The Housemaid", "Freida McFadden"),
                  ("The Girl on the Train", "Paula Hawkins"), ("The Woman in the Window", "A.J. Finn")]},
    {"query": "a woman takes a job in a wealthy family's home and realizes something is very wrong",
     "type": "specific",
     "expected": [("The Housemaid", "Freida McFadden")]},
    {"query": "a glamorous old Hollywood star finally tells the story of her scandalous life and marriages",
     "type": "specific",
     "expected": [("The Seven Husbands of Evelyn Hugo", "Taylor Jenkins Reid")]},
    {"query": "a creepy detective story where an investigator hunts a disturbing killer",
     "type": "broad",
     "expected": [("Holly", "Stephen King"), ("Mr. Mercedes", "Stephen King"),
                  ("The Outsider", "Stephen King"), ("Finders Keepers", "Stephen King")]},
    {"query": "a sweet, funny high school romance about secret love letters",
     "type": "specific",
     "expected": [("To All the Boys I've Loved Before", "Jenny Han")]},
    {"query": "a teenage girl falls in love with a vampire",
     "type": "specific",
     "expected": [("Twilight", "Stephenie Meyer")]},
    {"query": "a heist with a crew of misfits set in a dark fantasy city",
     "type": "broad",
     "expected": [("Six of Crows", "Leigh Bardugo"), ("Crooked Kingdom", "Leigh Bardugo"),
                  ("The Lies of Locke Lamora", "Scott Lynch")]},
]
