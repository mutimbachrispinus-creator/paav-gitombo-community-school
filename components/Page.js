import BackButton from './BackButton';

export default function Page({ title, subtitle, image = '/images/campus/page-header-students.png', children }) {
  return (
    <>
      <div className="subpage-hero" style={{ backgroundImage: `url('${image}')` }}>
        <div className="overlay" />
        <div className="subpage-hero-content">
          <span className="subpage-eyebrow-pill">
            <i className="fa-solid fa-diamond" style={{ fontSize: '7px', color: 'var(--gold-accent)' }} />
            <span>{subtitle || 'PAAV-GITOMBO COMMUNITY SCHOOL'}</span>
          </span>
          <h1>{title}</h1>
          <div className="subpage-hero-rule" />
        </div>
      </div>
      <section className="subpage-body">
        <div className="wrapper">
          <BackButton current={title} />
          <div className="subpage-inner-frame">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
