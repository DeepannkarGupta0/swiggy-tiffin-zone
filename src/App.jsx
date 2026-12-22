import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getState, subscribe, resetStore } from './store';
import { callTool, clearLog } from './mcp/client';
import Icon from './components/Icon';
import McpPanel from './components/McpPanel';
import { PauseSheet, ReportSheet, SwapSheet, AddonSheet } from './components/ActionSheets';
import LocationSheet from './components/LocationSheet';
import WaitlistScreen from './screens/WaitlistScreen';
import KitchensScreen from './screens/KitchensScreen';
import KitchenDetailScreen from './screens/KitchenDetailScreen';
import JoinScreen from './screens/JoinScreen';
import MyTiffinScreen from './screens/MyTiffinScreen';
import ReviewsScreen from './screens/ReviewsScreen';
import { resolveLocation } from './lib/locations';
import { PLAN_DAYS } from './data/dummy';

const NAV = [
  { id: 'kitchens', label: 'Kitchens', icon: 'bowl' },
  { id: 'my', label: 'My Tiffin', icon: 'calendar' },
  { id: 'reviews', label: 'Reviews', icon: 'star' },
  { id: 'waitlist', label: 'Waitlist', icon: 'users' },
];

const OTHER_TABS = ['Food', 'Instamart', 'Dineout'];

export default function App() {
  const state = useSyncExternalStore(subscribe, getState);

  const [tab, setTab] = useState(() => (getState().user ? 'kitchens' : 'waitlist'));
  const [detailId, setDetailId] = useState(null);
  const [joinId, setJoinId] = useState(null);
  const [sheet, setSheet] = useState(null); // 'pause' | 'report' | 'swap'
  const [dropMode, setDropMode] = useState(() => getState().plan?.dropMode || 'door');
  const [reviewKitchen, setReviewKitchen] = useState(() => getState().plan?.kitchenId || 'A');
  const [composeOnOpen, setComposeOnOpen] = useState(false);
  const [justStarted, setJustStarted] = useState(false);
  const [toast, setToast] = useState(null);

  const toastTimer = useRef(null);
  const booted = useRef(false);

  useEffect(() => {
    if (booted.current) return;
    booted.current = true;
    callTool('get_addresses');
  }, []);

  const showToast = useCallback((msg) => {
    clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = setTimeout(() => setToast(null), 2700);
  }, []);

  function goTab(next) {
    setDetailId(null);
    setJoinId(null);
    setSheet(null);
    if (next !== 'my') setJustStarted(false);
    if (next === 'reviews') {
      const st = getState();
      if (st.plan) setReviewKitchen(st.plan.kitchenId);
      setComposeOnOpen(false);
    }
    setTab(next);
  }

  function openReviews(kitchenId, compose) {
    setReviewKitchen(kitchenId);
    setComposeOnOpen(!!compose);
    setDetailId(null);
    setJoinId(null);
    setSheet(null);
    setTab('reviews');
  }

  function handleReset() {
    resetStore();
    clearLog();
    setTab('waitlist');
    setDetailId(null);
    setJoinId(null);
    setSheet(null);
    setDropMode('door');
    setReviewKitchen('A');
    setComposeOnOpen(false);
    setJustStarted(false);
    setToast(null);
    callTool('get_addresses');
    showToast('Demo data reset');
  }

  const screenKey = joinId ? 'join-' + joinId : detailId ? 'detail-' + detailId : 'tab-' + tab;
  const loc = resolveLocation(state);

  return (
    <div className="stage">
      <div className="phone">
        <header className="app-top">
          <div className="top-row">
            <div className="brand">Swiggy</div>
            <button
              className="loc"
              onClick={() => setSheet('location')}
              title="Change your area"
              aria-label={`Change area, currently ${loc.label}`}
            >
              <Icon name="pin" size={13} /> {loc.area}, {loc.city}
              <Icon name="chevronDown" size={12} className="loc-chev" />
            </button>
          </div>
          <div className="swiggy-tabs">
            {OTHER_TABS.map((t) => (
              <button
                key={t}
                className="stab"
                onClick={() => showToast(`${t} is not part of this prototype — only Tiffin Zone is.`)}
              >
                {t}
              </button>
            ))}
            <button className="stab active" onClick={() => goTab(tab)}>
              Tiffin Zone
              <span className="new-dot">NEW</span>
            </button>
          </div>
        </header>

        <main className="screen-scroll" key={screenKey}>
          {joinId ? (
            <JoinScreen
              kitchenId={joinId}
              state={state}
              dropMode={dropMode}
              setDropMode={setDropMode}
              onBack={() => {
                setJoinId(null);
                setDetailId(joinId);
              }}
              onGoWaitlist={() => goTab('waitlist')}
              onDone={(data) => {
                setJoinId(null);
                setJustStarted(true);
                setTab('my');
                showToast(`Plan started · ${data.plan.mealsPerCycle} meals · ${PLAN_DAYS} days`);
              }}
              showToast={showToast}
            />
          ) : detailId ? (
            <KitchenDetailScreen
              kitchenId={detailId}
              state={state}
              dropMode={dropMode}
              setDropMode={setDropMode}
              onBack={() => setDetailId(null)}
              onJoin={(id) => {
                setDetailId(null);
                setJoinId(id);
              }}
              onReadReviews={(id) => openReviews(id, false)}
              onWriteReview={(id) => openReviews(id, true)}
              onGoWaitlist={() => goTab('waitlist')}
              onGoMyTiffin={() => goTab('my')}
              showToast={showToast}
            />
          ) : tab === 'waitlist' ? (
            <WaitlistScreen
              state={state}
              showToast={showToast}
              onExplore={() => goTab('kitchens')}
              onGoMyTiffin={() => goTab('my')}
              onOpenLocation={() => setSheet('location')}
            />
          ) : tab === 'kitchens' ? (
            <KitchensScreen
              state={state}
              dropMode={dropMode}
              setDropMode={setDropMode}
              onOpenKitchen={(id) => setDetailId(id)}
              onGoMyTiffin={() => goTab('my')}
            />
          ) : tab === 'my' ? (
            <MyTiffinScreen
              state={state}
              justStarted={justStarted}
              onDismissBanner={() => setJustStarted(false)}
              openSheet={(type) => setSheet(type)}
              onGoKitchens={() => goTab('kitchens')}
              onGoWaitlist={() => goTab('waitlist')}
              onRateKitchen={(id) => openReviews(id, true)}
              showToast={showToast}
            />
          ) : (
            <ReviewsScreen
              state={state}
              selectedId={reviewKitchen}
              setSelectedId={setReviewKitchen}
              composeOnOpen={composeOnOpen}
              onComposeDone={() => setComposeOnOpen(false)}
              showToast={showToast}
              onGoWaitlist={() => goTab('waitlist')}
            />
          )}
        </main>

        {!detailId && !joinId && (
          <nav className="bottom-nav" aria-label="Tiffin Zone">
            {NAV.map((item) => (
              <button
                key={item.id}
                className={'nav-btn' + (tab === item.id ? ' active' : '')}
                onClick={() => goTab(item.id)}
              >
                <Icon name={item.icon} size={20} />
                <span>{item.label}</span>
                {item.id === 'my' && state.plan && <span className="nav-dot" />}
              </button>
            ))}
          </nav>
        )}

        {sheet === 'pause' && state.plan && (
          <PauseSheet state={state} close={() => setSheet(null)} showToast={showToast} />
        )}
        {sheet === 'report' && state.plan && (
          <ReportSheet state={state} close={() => setSheet(null)} showToast={showToast} />
        )}
        {sheet === 'swap' && state.plan && (
          <SwapSheet state={state} close={() => setSheet(null)} showToast={showToast} />
        )}
        {sheet && typeof sheet === 'object' && sheet.type === 'addon' && state.plan && (
          <AddonSheet state={state} slot={sheet.slot} close={() => setSheet(null)} showToast={showToast} />
        )}
        {sheet === 'location' && (
          <LocationSheet
            state={state}
            close={() => setSheet(null)}
            showToast={showToast}
            onChanged={() => {
              setDetailId(null);
              setJoinId(null);
            }}
          />
        )}

        {toast && (
          <div className="toast" role="status">
            {toast}
          </div>
        )}
      </div>

      <McpPanel onReset={handleReset} />
    </div>
  );
}
