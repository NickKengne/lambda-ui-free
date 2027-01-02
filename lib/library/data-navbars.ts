import type { LibraryItem } from "./data";

const MOTION = ["motion", "@hugeicons/react", "@hugeicons/core-free-icons"];
const RADIX = (name: string) => `@radix-ui/react-${name}`;

const item = (slug: string, name: string, description: string, requires: string[], usage: string, whenToUse: string[], props: LibraryItem["props"], a11y: string[], dependencies: string[] = []): LibraryItem => ({
  slug, name, description, requires, whenToUse, props, a11y, dependencies: [...MOTION, ...dependencies],
  usage: `import { ${name.replace(/ navbar$/, "")}Navbar } from "@/components/lambda/${slug}";\n\n${usage}`,
});

/** Navbars made for one kind of app. */
export const NAVBARS: LibraryItem[] = [
  item("assistant-navbar", "Assistant navbar", "The bar over an AI conversation: the model, a title you rename in place, a ring that fills with the context window, a temporary mode and sharing.",
    ["animated-counter", "dropdown-menu", "inline-edit", "popover", "tooltip"],
    `<AssistantNavbar models={models} model={model} onModelChange={setModel} title={title} onTitleChange={rename}
  context={[{ label: "Messages", tokens: 86000 }, { label: "Files", tokens: 31000 }]} contextLimit={200000}
  temporary={temporary} onTemporaryChange={setTemporary} onNewChat={newChat} onShare={share} />`,
    ["AI assistants and chat products.", "The full screen around it is Assistant home."],
    [["models / model / onModelChange", "AssistantModel[] / string / fn", "required", "Name, detail and logo of each model."], ["title / onTitleChange", "string / (title) => void", "required", "Enter saves, Escape cancels."], ["context / contextLimit", "{ label; tokens }[] / number", "required", "The ring turns amber at 75% and red at 90%."], ["temporary / onTemporaryChange", "boolean / fn", "required", "A dashed line replaces the border, and sharing is off."], ["onNewChat / onShare", "() => void", "required", ""], ["onSidebar", "() => void", "", "Shows a button that opens your sidebar."]],
    ["The temporary mode is a pressed button, and turning it on is announced.", "The ring says how full the context is."], [RADIX("dropdown-menu"), RADIX("popover"), RADIX("tooltip")]),

  item("editor-navbar", "Editor navbar", "The top bar of a canvas editor: File, Edit and View menus, a file name to rename in place, tools picked by letter, the people in the file, zoom and sharing.",
    ["animated-counter", "avatar", "dropdown-menu", "inline-edit", "sliding-highlight", "tooltip"],
    `<EditorNavbar logo={<Logo />} menus={menus} file={file} onFileChange={rename} saved="saved" tools={tools} tool={tool} onToolChange={setTool}
  zoom={zoom} onZoomChange={setZoom} onUndo={undo} onRedo={redo} people={people} following={following} onFollow={setFollowing} onPresent={present} onShare={share} />`,
    ["Design tools, whiteboards, diagram and slide editors."],
    [["menus", "EditorMenu[]", "required", "Label and items, with shortcuts and separators."], ["file / onFileChange / saved", 'string / fn / "saved" | "saving" | "offline"', "required", ""], ["tools / tool / onToolChange", "EditorTool[] / string / fn", "required", "The letter of a tool picks it, except while typing."], ["zoom / onZoomChange / onZoomFit", "number / fn / fn", "required / required / none", "In percent."], ["onUndo / onRedo / canUndo / canRedo", "fn / fn / boolean", "required / true", ""], ["people / following / onFollow", "EditorPerson[] / string | null / fn", "required / null / required", "Click a face to follow it: the bar takes its color."], ["onPresent / onShare", "() => void", "required", ""]],
    ["The menus are a menubar: arrows move between them.", "Tools are pressed buttons that name their shortcut."], [RADIX("avatar"), RADIX("dropdown-menu"), RADIX("menubar"), RADIX("tooltip")]),

  item("player-navbar", "Player navbar", "A navbar for music and podcasts: the song plays inside the bar, with its controls, the queue, and a line along the bottom edge that you drag to seek.",
    ["avatar", "popover", "sliding-highlight"],
    `<PlayerNavbar logo={<Logo />} tabs={tabs} tab={tab} onTabChange={setTab} queue={queue} track={track} onTrackChange={play}
  playing={playing} onPlayingChange={setPlaying} position={seconds} onSeek={seek} onLike={like} onSearch={openSearch} user={user} />`,
    ["Music, radio and podcast apps.", "It draws the state: your audio element keeps the time."],
    [["queue / track / onTrackChange", "PlayerTrack[] / string / fn", "required", "Title, artist, cover and length. What follows the track is up next."], ["playing / onPlayingChange", "boolean / fn", "required", ""], ["position / onSeek", "number / (seconds) => void", "required", "The song moves when the thumb is released."], ["tabs / tab / onTabChange", "{ id; label }[] / string / fn", "required", ""], ["onLike / onSearch", "(id) => void / () => void", "required", ""], ["onBack / onForward", "() => void", "", "Show the history arrows."]],
    ["The line is a slider, moved with the arrows, that reads out the time.", "A new song is announced."], [RADIX("avatar"), RADIX("popover"), RADIX("slider")]),

  item("streaming-navbar", "Streaming navbar", "A navbar for films and series. It lies clear over the artwork and turns solid as you scroll, opens genres onto their titles, searches with pictures, and switches profile.",
    ["avatar", "dropdown-menu"],
    `<StreamingNavbar logo={<Logo />} links={links} value={page} onValueChange={setPage} genres={genres} search={search} onOpen={open} profiles={profiles} profile={profile} onProfileChange={setProfile} />`,
    ["Video platforms, film catalogs and festivals.", "Place it right before the artwork it covers."],
    [["links / value / onValueChange", "{ id; label }[] / string / fn", "required", ""], ["genres / onGenre", "{ id; label; titles }[] / (id) => void", "required / none", "Four titles are shown for each."], ["search", "(query) => StreamingTitle[]", "required", "Called as people type."], ["onOpen", "(title) => void", "required", ""], ["profiles / profile / onProfileChange", "StreamingProfile[] / string / fn", "required", ""], ["overlay", "boolean", "true", "Off, the bar is solid and takes its own room."], ["scrollRef", "RefObject<HTMLElement | null>", "the page", "When a box scrolls instead."]],
    ["Escape and a click outside close the panels.", "Escape gives the focus back to the search button."], [RADIX("avatar"), RADIX("dropdown-menu")]),

  item("travel-navbar", "Travel navbar", "A navbar for booking trips. A small pill sums up the trip; it opens into a full search where the place leads to the dates, and the dates to the guests.",
    ["animated-counter", "avatar", "calendar", "sliding-highlight"],
    `<TravelNavbar logo={<Logo />} kinds={kinds} kind={kind} onKindChange={setKind} places={places}
  guests={[{ id: "adults", label: "Adults" }, { id: "children", label: "Children" }]} trip={trip} onTripChange={setTrip} onSearch={search} user={user} />`,
    ["Stays, flights, car rental and event booking."],
    [["trip / onTripChange", "TravelTrip / (trip) => void", "required", "Place, from, to, and a number for each kind of guest."], ["places", "TravelPlace[]", "required", "Name, detail and picture. Typing filters them."], ["guests", "TravelGuests[]", "required", "Label, detail and a maximum, 16 by default."], ["kinds / kind / onKindChange", "{ id; label }[] / string / fn", "required", "What can be booked."], ["onSearch", "(trip) => void", "required", ""], ["today", "Date", "the day it opens", "The first day that can be booked."], ["savedCount", "number", "0", ""]],
    ["The pill reads out the whole trip.", "Enter takes the first place, Escape closes and gives the focus back to the pill."], ["date-fns", "react-day-picker@8.10.1", RADIX("avatar")]),

  item("bank-navbar", "Bank navbar", "A navbar for a bank: the account in use with its balance, a switcher with the total, an eye that hides every amount, tabs with what is waiting, and one button to move money.",
    ["animated-counter", "avatar", "dropdown-menu", "popover", "sliding-highlight"],
    `<BankNavbar logo={<Logo />} accounts={accounts} account={account} onAccountChange={setAccount} hidden={hidden} onHiddenChange={setHidden}
  total="€58,214.90" tabs={tabs} tab={tab} onTabChange={setTab} actions={actions} onAction={start} user={user} />`,
    ["Banks, wallets, accounting and payroll."],
    [["accounts / account / onAccountChange", "BankAccount[] / string / fn", "required", "Name, last digits, balance, currency and the change of the day."], ["hidden / onHiddenChange", "boolean / fn", "required", "Hidden amounts are not in the page at all."], ["total", "string", "", "All accounts together, already formatted."], ["tabs / tab / onTabChange", "{ id; label; count? }[] / string / fn", "required", ""], ["actions / onAction", "BankAction[] / (id) => void", "required", "The ways to move money."]],
    ["Screen readers hear that an amount is hidden.", "The eye is a pressed button."], [RADIX("avatar"), RADIX("dropdown-menu"), RADIX("popover")]),

  item("market-navbar", "Market navbar", "A navbar for a trading app: a market picker with search and favorites, the last price tinted by its move, the day in figures, the state of the feed, and a tape of the other markets.",
    ["animated-counter", "popover", "sliding-highlight", "status-dot"],
    `<MarketNavbar logo={<Logo />} markets={markets} market={symbol} onMarketChange={setSymbol} favorites={favorites} onFavoritesChange={setFavorites} latency={feed.delay} equity="$24,806.10" onDeposit={deposit} />`,
    ["Brokers, exchanges and portfolio trackers.", "The full screen around it is Trading desk."],
    [["markets / market / onMarketChange", "Market[] / string / fn", "required", "Symbol, name, logo, price, change, high, low and volume."], ["favorites / onFavoritesChange", "string[] / fn", "required", "Symbols with a star."], ["latency", "number | null", "required", "In ms. Amber over 250, and null says the feed is cut."], ["equity", "string", "required", "Already formatted."], ["onDeposit", "() => void", "required", ""]],
    ["The picker is a combobox: arrows move, Enter chooses.", "The tape stops under the pointer and on focus, and stays still with reduced motion."], [RADIX("popover")]),

  item("social-navbar", "Social navbar", "A navbar for a social app: icon tabs in the middle with unread counts, search, a post button, and a pill that drops in when new posts are waiting. On phones the tabs move to the bottom.",
    ["animated-counter", "avatar", "sliding-highlight"],
    `<SocialNavbar logo={<Logo />} tabs={tabs} value={tab} onValueChange={setTab} fresh={{ count: 12, people: ["Maya Cole", "Omar Haddad"] }} onFresh={showNew} onSearch={search} onPost={compose} user={user} />`,
    ["Social networks, communities and forums.", "On phones, leave room for the bar at the bottom of the page."],
    [["tabs / value / onValueChange", "SocialTab[] / string / fn", "required", "Label, icon and unread count. Over 99 reads 99+."], ["fresh / onFresh", "{ count; people } / () => void", "", "Posts that came in since the feed was loaded."], ["onSearch", "(query) => void", "required", ""], ["onPost", "() => void", "required", ""]],
    ["Each tab says its name and how many things are new.", "The pill is announced without taking the focus."], [RADIX("avatar")]),

  item("delivery-navbar", "Delivery navbar", "A navbar for food and grocery delivery: where it goes, delivery or pickup, search, the order under way with its minutes, and a basket that widens to show its total.",
    ["animated-counter", "avatar", "popover", "segmented-control"],
    `<DeliveryNavbar logo={<Logo />} addresses={addresses} address={address} onAddressChange={setAddress} onAddAddress={addAddress} mode={mode} onModeChange={setMode}
  order={order} basket={{ count: 3, total: "$28.50" }} onBasket={openBasket} onSearch={search} />`,
    ["Restaurants, groceries and local shops that deliver."],
    [["addresses / address / onAddressChange", "DeliveryAddress[] / string / fn", "required", ""], ["mode / onModeChange", '"delivery" | "pickup" / fn', "required", ""], ["order", "DeliveryOrder | null", "", "Shop, steps, current step, minutes and courier."], ["onCall", "() => void", "", "Shows a button to call the courier."], ["basket / onBasket", "{ count; total } / fn", "required", "Empty, it is only an icon."], ["onSearch / onAddAddress", "(query) => void / () => void", "required", ""]],
    ["The order and the basket read out their state.", "The steps are an ordered list with the current one marked."], [RADIX("avatar"), RADIX("popover"), RADIX("radio-group")]),

  item("course-navbar", "Course navbar", "The bar over a lesson: every lesson is a segment of the line below it, the outline opens from the title, and finishing one moves you to the next.",
    ["animated-counter", "popover"],
    `<CourseNavbar course="Foundations of interface design" chapters={chapters} lesson={lesson} onLessonChange={setLesson} done={done} onDoneChange={setDone} streak={12} />`,
    ["Online courses, training and tutorials."],
    [["chapters", "CourseChapter[]", "required", "Title and lessons. A longer lesson has a longer segment."], ["lesson / onLessonChange", "string / (id) => void", "required", ""], ["done / onDoneChange", "string[] / (ids) => void", "required", "Ids of the finished lessons."], ["course / backHref", "string", 'required / "/"', ""], ["streak", "number", "", "Days in a row."]],
    ["The line is a progress bar with the number of finished lessons.", "The current lesson is marked in the outline."], [RADIX("popover")]),

  item("news-navbar", "News navbar", "A navbar for a newspaper. The large name scrolls away and comes back small beside the sections, which stay, with a line that tells how much is left to read and live headlines.",
    ["sliding-highlight"],
    `<NewsNavbar name="The Meridian" date="Monday, December 21" sections={sections} section={section} onSectionChange={setSection}
  live={[{ text: "Ferry service resumes on the north coast", href: "/ferry" }]} onSearch={openSearch} subscribe={{ label: "Subscribe", href: "/subscribe" }} />`,
    ["Newspapers, magazines and long blogs.", "Place it directly in the element that holds the whole page, so it can stay at the top."],
    [["name / date / edition", "string", "required / required / none", "The date is already written out."], ["sections / section / onSectionChange", "{ id; label }[] / string / fn", "required", ""], ["live / every", "{ text; href }[] / number", "none / 5000", "Headlines of the moment, and how long each one stays in ms."], ["subscribe", "{ label; href }", "required", ""], ["onSearch", "() => void", "required", ""], ["scrollRef", "RefObject<HTMLElement | null>", "the page", "When a box scrolls instead."]],
    ["The headlines stop under the pointer and on focus, and have a pause button.", "The name can only be reached where it is visible."]),

  item("calendar-navbar", "Calendar navbar", "The top bar of a calendar: today, back and forward, a title that slides the way you go and opens a small month, the calendars to show, the view, and the next meeting.",
    ["animated-counter", "calendar", "popover", "segmented-control", "tooltip"],
    `<CalendarNavbar date={date} onDateChange={setDate} today={today} view={view} onViewChange={setView} calendars={calendars} shown={shown} onShownChange={setShown}
  next={{ title: "Design review", minutes: 8, onJoin: join }} onNew={newEvent} />`,
    ["Calendars, booking tools and shift planning."],
    [["date / onDateChange", "Date / (date) => void", "required", ""], ["today", "Date", "required", "Passed in, so a page made ahead of time can be right."], ["view / onViewChange", '"day" | "week" | "month" / fn', "required", "The arrows move by one of them."], ["calendars / shown / onShownChange", "CalendarSource[] / string[] / fn", "required", ""], ["next", "{ title; minutes; onJoin? }", "", "Join appears from ten minutes before."], ["onNew", "() => void", "required", ""]],
    ["T goes to today, D, W and M change the view, the arrows move. None of them work while typing.", "The calendars are checkboxes."], ["date-fns", "react-day-picker@8.10.1", RADIX("popover"), RADIX("radio-group"), RADIX("tooltip")]),
];
