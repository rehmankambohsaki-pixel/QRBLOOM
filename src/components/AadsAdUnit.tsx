import { MonetagDirectLink } from './MonetagDirectLink';

export function AadsAdUnit() {
  return (
    <aside
      aria-label="Advertisement"
      className="relative isolate z-0 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 space-y-6"
    >
      <MonetagDirectLink variant="card" />
      <div
        id="frame"
        style={{
          width: '100%',
          margin: 'auto',
          position: 'relative',
          zIndex: 99998,
        }}
      >
        <iframe
          title="A-Ads Advertisement"
          loading="lazy"
          data-aa="2467698"
          src="https://acceptable.a-ads.com/2467698/?size=Adaptive"
          style={{
            border: 0,
            padding: 0,
            width: '70%',
            height: 'auto',
            minHeight: '90px',
            overflow: 'hidden',
            display: 'block',
            margin: 'auto',
          }}
        />
        <div
          style={{
            width: '70%',
            margin: 'auto',
            position: 'absolute',
            left: 0,
            right: 0,
          }}
        >
          <a
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-block',
              fontSize: '13px',
              color: '#263238',
              padding: '4px 10px',
              background: '#F8F8F9',
              textDecoration: 'none',
              borderRadius: '0 0 4px 4px',
            }}
            id="frame-link"
            href="https://aads.com/campaigns/new/?source_id=2467698&source_type=ad_unit&partner=2467698"
          >
            Advertise here
          </a>
        </div>
      </div>
    </aside>
  );
}

export function AadsFooterAdUnit() {
  return (
    <div
      aria-label="Advertisement"
      className="relative isolate z-0 w-full mt-8"
    >
      <div
        id="frame-footer"
        style={{
          width: '100%',
          margin: 'auto',
          position: 'relative',
          zIndex: 99998,
        }}
      >
        <iframe
          title="A-Ads Footer Advertisement"
          loading="lazy"
          data-aa="2467700"
          src="https://acceptable.a-ads.com/2467700/?size=Adaptive"
          style={{
            border: 0,
            padding: 0,
            width: '70%',
            height: 'auto',
            minHeight: '90px',
            overflow: 'hidden',
            display: 'block',
            margin: 'auto',
          }}
        />
      </div>
    </div>
  );
}

