# Sonda manier Bielika 11B

Badanie: jak wygląda polski "slop" AI u źródła. 60 tekstów marketingowych wygenerowanych modelem [Bielik 11B v3](https://huggingface.co/speakleash/Bielik-11B-v3.0-Instruct) (SpeakLeash), jedynym dużym LLM trenowanym natywnie na polszczyźnie, celowo BEZ żadnych wytycznych stylistycznych. Potem analiza częstości fraz, struktur i typografii.

Data badania: lipiec 2026. Autor: Grzegorz Wysocki ([wysocki.lu](https://wysocki.lu)).

## Po co

Listy "zakazanych fraz AI" krążące po internecie są tłumaczone z angielskiego. Chcieliśmy sprawdzić, czy polski model ma te same maniery, czy własne. Odpowiedź: własne. To badanie zasiliło skill [pisz-po-ludzku](https://github.com/wysocki-lu/pisz-po-ludzku).

## Metodologia

- **Model**: SpeakLeash/bielik-11b-v3.0-instruct (kwantyzacja Q4_K_M, lokalnie przez ollama)
- **Korpus**: 5 tematów branżowych (SEO, Google Ads, Meta Ads, e-commerce, strony www) x 6 formatów (artykuł blogowy, komentarz do raportu, post social, e-mail do klienta, sekcja landing, poradnik) x 2 temperatury (0,7 i 1,0) = 60 tekstów
- **Prompty**: neutralne polecenia copywriterskie, zero instrukcji stylistycznych i zero list zakazów. System prompt: "Jesteś copywriterem w agencji marketingowej. Piszesz po polsku."
- **Analiza**: automatyczne zliczanie fraz z referencyjnej listy 75 pozycji, mining n-gramów (próg: n-gram w co najmniej 8% tekstów, bez tokenów tematycznych), startery zdań, znaki typograficzne, maniery strukturalne

Całość do odtworzenia: `node skrypty/sonda.mjs generate` (wymaga lokalnego ollama z modelem) + `node skrypty/sonda.mjs analyze`. Surowy korpus w [dane/korpus/](dane/korpus/), pełny raport liczbowy w [dane/REPORT.md](dane/REPORT.md).

## Najważniejsze wyniki

### 1. Polski slop jest inny niż angielski

Z 75 fraz zakazanych pochodzących z anglojęzycznych list anty-AI w korpusie trafiło zaledwie **7**. Bielik prawie nie używa kalk typu "warto zauważyć, że" w ich podręcznikowej formie, za to ma własny repertuar.

### 2. Maniera numer jeden: asystenckie preambuły (25/60 tekstów)

"Oto propozycja artykułu:", "Oto komentarz specjalisty:", "Oto kilka powodów". Model w 42% tekstów najpierw zapowiada dostarczenie treści, zamiast ją dostarczyć.

### 3. Pogrubienia markdown: 489 wystąpień

Model pogrubia etykiety, śródtytuły i "ważne" frazy nawet w mailach i postach, gdzie `**gwiazdki**` wyświetlają się dosłownie.

### 4. Em-dash to NIE polski problem

Słynny długi myślnik, sztandarowy tell modeli anglojęzycznych: **0 wystąpień**. En-dash pojawił się w 8/60 tekstów. Polskiego modelu nie poznaje się po myślniku, tylko po "Oto...", pogrubieniach i frazesach.

### 5. Rejestr: model mówi klientowi na "ty"

W mailach do klienta biznesowego Bielik domyślnie pisze per "Ty" ("Twojego biznesu", "u Ciebie w porządku"), łącznie z kalką "Mam nadzieję, że ten e-mail znajdzie Pana w dobrej formie". Po polsku to błąd rejestru.

### 6. Frazy potwierdzone empirycznie (top)

| Fraza | Tekstów z frazą |
|---|---|
| pod kątem | 11/60 |
| nie tylko..., ale | 8/60 |
| co przekłada się na | 7/60 |
| dlaczego warto | 7/60 |
| (co) świadczy o | 7/60 |
| mam nadzieję, że | 6/60 |
| upewnij się, że (kalka z "make sure") | 6/60 |
| to kluczowy / klucz do sukcesu | 6/60 |

### 7. Pozostałe maniery

- nagłówki Title Case (Każde Słowo Wielką Literą): 7/60 tekstów
- emoji: 38 sztuk w 13/60 tekstach (głównie posty social)
- koloryzowanie raportowe: "imponująca liczba", "bardzo dobre rezultaty" zamiast pozostawienia liczb
- w jednej z prób model policzył "procent konwersji z kliknięć" dzieląc konwersje przez wydatek w złotych

### 8. Co Bielik robi dobrze

- **Fleksja bezbłędna** w całym korpusie, także w trudnych złożeniach. Problem polskiego AI to maniera, nie gramatyka.
- Poprawne formy grzecznościowe, gdy już ich użyje ("Dzień dobry", "Szanowni Państwo", poprawna odmiana "Państwa").
- Poprawna arytmetyka wskaźników (z wyjątkiem opisanym wyżej) i naturalne wplatanie liczb w zdania.

## Ograniczenia badania

- Jeden model, jedna kwantyzacja (Q4_K_M): pełna precyzja może zachowywać się nieco inaczej.
- 60 tekstów to sonda, nie pełny benchmark; wyniki traktujemy jako mocne sygnały częstości, nie pomiar laboratoryjny.
- Tematy ograniczone do marketingu; slop Bielika w innych domenach (prawo, medycyna) może wyglądać inaczej.
- Prompty po polsku i format "copywriter agencji": inna rama (np. czat konsumencki) może zmieniać maniery.

## English summary

We generated 60 Polish marketing texts with Bielik 11B (the only major natively Polish LLM) using neutral prompts with zero style instructions, then measured phrase frequencies, n-grams and typography. Key finding: Polish AI slop is different from English slop. Only 7 of 75 banned phrases from English-derived anti-slop lists appeared at all. Instead, the model opens 42% of texts with an assistant preamble ("Oto propozycja..."), inserts 489 markdown bolds into plain-text formats, defaults to informal "ty" register in business emails, and produces exactly zero em-dashes, so the most famous English AI tell does not transfer to Polish. Corpus, methodology, limitations and a standalone reproduction script included.

## Licencja

Kod i opracowanie: MIT, (c) 2026 Grzegorz Wysocki. Teksty w `dane/korpus/` zostały wygenerowane modelem Bielik-11B-v3.0-Instruct i są publikowane jako dane badawcze; model na licencji Apache 2.0 (SpeakLeash).
