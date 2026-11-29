import Link from 'next/link';
import BackButton from './BackButton';

export default function Page({ title, subtitle, image = '/images/campus/page-header-students.png', children }) {
  return (
    <>
      <div className="subpage-hero" style={{ backgroundImage: `url('${image}')` }}>
        <div className="overlay" />
        <div className="subpage-hero-content">
          <h5>{subtitle || 'PAAV-GITOMBO COMMUNITY SCHOOL'}</h5>
          <h1>{title}</h1>
        </div>
      </div>
      <section className="subpage-body">
        <div className="wrapper">
          <BackButton current={title} />
          <div style={{ maxWidth: '1240px', margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
