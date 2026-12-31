# Words

The screen word is Bulgarian. The code name is English. Use no others for these things. A word that is missing here is added here first, then used.

**How the app speaks.** Buttons and menu actions use the short form: «Добави централа», «Започни проект». Whole sentences to the person use «Вие»: «Добавете договора, за да обясним остатъка.» One action has one verb everywhere.

| Screen | Code | Meaning |
|---|---|---|
| Дружество | `Company` | The customer: one legal entity or natural person |
| Централа | `Plant` | One solar or wind plant, or a stand-alone battery (9.6) |
| Точка на измерване | `MeteringPoint` | Where the commercial meter sits |
| Търговец | `Trader` | The licensed trader the user calls "broker"; usually also the balancing coordinator |
| Договор, Оферта | `TradeContract`, `TradeOffer` | What is signed, what is offered |
| Отчет от търговеца | `TraderStatement` | The trader's monthly settlement. «Отчет» is used for nothing else |
| Пазарна стойност | market value | The plant's own energy times the price of each quarter-hour |
| Получено | received | What the trader's statement pays |
| По договор | contract value | What the contract formula gives |
| Свободен пазар, нето | free market, net | Market value less the realistic cost of getting there |
| Разлика, необяснено | gap, unexplained | Market value less received, and the part no cause explains |
| Несъответствие в отчета | statement difference | Contract value less received. Only this may lead to a question to the trader |
| Оценка, Предварително, Окончателно | `ESTIMATE`, `PRELIMINARY`, `FINAL` | How far a figure can be trusted |
| Задължение | `Duty` | Something the law asks of the plant's owner |
| Срок по закон | `ProjectClock` | A term set by law inside a project, ours or the operator's |
| Проект, Етап | `Project`, `ProjectStage` | A piece of work with an end, and its parts |
| Задача | `WorkItem` | Every task, in a project or on a plant. A maintenance job adds a `WorkOrder` |
| Чакаме, Какво ни държи | waiting on, cause of delay | Who we wait for, and what holds the finish |
| Външен участник, Фирма | `ProjectGuest`, `Firm` | A person let into one project; an entry in the address book |
| Доклад за проекта | `ProjectReport` | The PDF for a bank or partner |
| Аларма, Ограничение | `Alarm`, `CurtailmentEvent` | A fault that needs a person; output limited on purpose |
| Месечна справка | `MonthlyReport` | Our own monthly summary for the owner. Never «отчет» |
| Сравнение | the comparison | The tab with broker against free market |
| Срокове | deadlines | Every date from duties, documents, contracts, projects and work, in one list |
| Документи | `Document` | Permits, contracts and papers, each once |
| Връзки | connections | Links to inverter makers, loggers and meters |
| След вноските | after levies | The same comparison after statutory contributions |
| Частично | coverage below 98% | Part of the period has no data. Only the covered part is shown, and no gap |
| Непроизведена енергия | unproduced energy | What the plant did not make, by cause. Never «загуби» |
| Данни за модела | `PlantModel` | Tilt, direction and equipment, used to estimate expected output |
| Дневник на дейностите | work history | Finished work on a plant, for the monthly summary and for export |
| Премия и гаранции за произход | premium and guarantees of origin | Support income, kept apart from the market comparison |
| Инвестиционен проект | technical design | The designer's papers for a building permit. «Проект» alone is always our `Project` |
| Изисква внимание | needs attention | The first block of «Начало» |
| Силна светлина | high-contrast theme | For reading outdoors. Not «Слънце», which would read as weather |

Never on a screen: «работен елемент», "critical path", "the trader owes", "the trader cheats", or the name of a source repository.

## Banned words

From Annex B.13, which also has the approved sentences of the comparison.

**Never**, in any screen, push, letter, report or store text:
- an accusation: «търговецът Ви дължи», «измама», «краде», «лъже», «ощетява», «надвзел», «откраднати», «загубихте», «пропуснахте», or any other form of these words. «Дължи се» is allowed only for a levy;
- «неизплатена сума» for anything but an unpaid, issued document;
- «гарантирана», «сигурна печалба», «най-добрият търговец», «най-добра оферта», «препоръчваме Ви търговец»;
- a gap in red with an exclamation mark, or a gap without its status;
- a trader's name in a push text or in a shared picture;
- the baseload average in the same chart scale as a loss.

**The guard.** A test scans every text of the app, and every letter, push and PDF made from the synthetic examples, for the list above. Bulgarian inflects, so accusations are found by stem, in upper and lower case:

| Stem at the start of a word | Planted example that must fail |
|---|---|
| «измам» | «Измамен сте от търговеца.» |
| «крад», «окрад», «открад», «кражб» | «Търговецът открадна от енергията Ви.» |
| «лъж», «лъг», «излъг» | «Излъгали са Ви в отчета.» |
| «ощет» | «Вие сте ощетен.» |
| «надвз» | «Надвзета такса.» |
| «дълж», but not «дължин» (length) | «Дължат Ви 65,60 EUR.» |
| «губ», «загуб» | «Загубили сте 65,60 EUR.» |
| «пропусн» | «Пропуснати приходи: 65,60 EUR.» |

- The stem counts only at the start of a word, so «задължение», «продължава» and «удължава» pass, and so does «дължина на кабела». A test holds these four too.
- An exception is one whole text by its key, with its place and a reason, in one short file. It starts with two kinds: «Дължи се» and «Не се дължи» for a levy, and the warning for a deadline of the owner in Annex E («Ако пропуснете този ден, процедурата се прекратява»). «Дължи се» anywhere else fails.
- For a cause write «идва от», not «се дължи на».
- The other banned phrases are searched as phrases, in every gender and number. The English words with the same meaning stand beside them in the same file.
- Quoted text of an act, names, and what a person typed are not scanned.
