import Page from '@/components/Page';
import Image from 'next/image';
import Link from 'next/link';
import DonateInteractiveHub from '@/components/DonateInteractiveHub';
import { S } from '@/lib/db';

export const dynamic = 'force-dynamic';
export const metadata = {
  title: 'Donate & Sponsor a Child | PAAV-Gitombo Community School',
  description: 'Support vulnerable children in Gitombo, Kiambu County. Donate towards the Senior School Capital Campaign, child sponsorship, and nutrition programs via M-Pesa, Equity Bank, or US 501(c)(3).'
};

export default async function DonatePage() {
  const s = await S();

  return (
    <Page
      title="Partner With Us: Invest in a Child's Future"
      subtitle="DONATE &amp; SPONSORSHIP"
      image="/images/campus/hero-whole-school.jpg"
    >
      <div style={{ maxWidth: '100%', margin: '0 auto' }}>
        <span className="lead-badge">TRANSFORMING LIVES</span>
        <h2>More Than Academics — It Takes a Community</h2>
        <div className="gold-divider" style={{ marginLeft: 0 }} />

        <p style={{ fontSize: '18px', lineHeight: 1.8, marginBottom: '30px', color: '#333' }}>
          At PAAV-Gitombo Community School, over 25+ vulnerable learners rely entirely on scholarships and benevolent sponsorship to access quality, Christ-centred education, daily hot meals, uniforms, and mentorship. Today, we are stepping into our next chapter: constructing the <strong>PAAV Senior School</strong> to ensure no learner in Gitombo drops out after completing Junior Secondary School (Grade 9).
        </p>

        {/* SENIOR SCHOOL CAPITAL CAMPAIGN HERO BANNER */}
        <div style={{
          background: 'linear-gradient(135deg, var(--dark-red) 0%, var(--primary-red) 100%)',
          color: '#ffffff',
          borderRadius: '12px',
          padding: '36px',
          marginBottom: '45px',
          boxShadow: '0 8px 24px rgba(137, 0, 7, 0.25)',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '30px',
          alignItems: 'center'
        }}>
          <div>
            <span style={{
              background: 'var(--gold-accent)',
              color: '#ffffff',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: 800,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              display: 'inline-block',
              marginBottom: '14px'
            }}>
              Urgent Capital Campaign
            </span>
            <h3 style={{ color: '#ffffff', fontSize: '26px', fontWeight: 800, marginBottom: '14px', lineHeight: 1.3 }}>
              {s.campaign_title || 'Building the PAAV Senior School (Grades 10–12)'}
            </h3>
            <p style={{ color: 'rgba(255,255,255,0.92)', fontSize: '15px', lineHeight: 1.7, marginBottom: '20px' }}>
              {s.campaign_goal_desc ||
                "In line with Kenya's Competency Based Education (CBE) transition, our learners need equipped classrooms, STEM laboratories, and creative arts facilities right here in Gitombo. Your contribution directly funds bricks, roofing, lab apparatus, and student bursaries."}
            </p>
            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap' }}>
              <a href="#giving-channels" className="btn-primary" style={{ background: '#ffffff', color: 'var(--primary-red)', fontWeight: 800, padding: '12px 24px' }}>
                <i className="fa-solid fa-hand-holding-heart" style={{ marginRight: '8px' }} /> Give via M-Pesa / Bank
              </a>
              <a href={s.donate_international_url || s.social_partner || 'https://www.coloradogives.org/donate/Paav-gitombo'} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ borderColor: 'rgba(255,255,255,0.7)', color: '#ffffff', padding: '12px 24px' }}>
                <i className="fa-solid fa-globe" style={{ marginRight: '8px' }} /> International 501(c)(3) Giving
              </a>
            </div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <img
              src={s.donate_flyer_image || '/images/campus/senior-fundraiser-flyer.jpg'}
              alt="PAAV Senior School Fundraiser Flyer"
              style={{ width: '100%', height: 'auto', maxHeight: '380px', objectFit: 'contain', borderRadius: '8px', background: 'rgba(0,0,0,0.2)' }}
            />
          </div>
        </div>

        {/* INTERACTIVE DONATE & SPONSORSHIP HUB */}
        <DonateInteractiveHub
          partnerUrl={s.donate_international_url || s.social_partner || 'https://www.coloradogives.org/donate/Paav-gitombo'}
          initialTarget={Number(s.campaign_target_kes) || 15000000}
          initialRaised={Number(s.campaign_raised_kes) || 6850000}
          campaignFundTitle={s.campaign_title || 'PAAV Senior School Construction Fund'}
          campaignGoalDesc={s.campaign_goal_desc || 'Goal: Construct 4 Senior Classrooms, Integrated Science Lab & STEM Workshop'}
          taiPaybill={s.tai_paybill || '644700'}
          taiAccount={s.tai_account || '005003818401'}
          equityPaybill={s.equity_paybill || '247247'}
          equityAccount={s.equity_account || '0721674622'}
        />

        {/* GIVING CHANNELS */}
        <h3 id="giving-channels" style={{ marginBottom: '10px' }}>Convenient Ways to Give</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '30px', fontSize: '15px' }}>
          Contributions can be made directly via official school Paybills in Kenya or through our US 501(c)(3) tax-exempt partner for international supporters.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '25px', marginBottom: '50px' }}>
          
          {/* TAI SACCO MPESA */}
          <div style={{
            background: 'var(--soft-bg)',
            border: '2px solid var(--border-grey)',
            borderRadius: '10px',
            padding: '28px',
            position: 'relative',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                background: '#43A047',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                <i className="fa-solid fa-mobile-screen-button" />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '18px', color: 'var(--text-dark)' }}>Tai Sacco &bull; M-Pesa</h4>
                <small style={{ color: 'var(--text-muted)' }}>Direct M-Pesa School Paybill</small>
              </div>
            </div>

            <div style={{ background: '#ffffff', borderRadius: '8px', padding: '16px', border: '1px solid var(--border-grey)', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Business No. (Paybill):</span>
                <strong style={{ fontSize: '17px', color: 'var(--primary-red)', letterSpacing: '1px' }}>{s.tai_paybill || '644700'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Account No.:</span>
                <strong style={{ fontSize: '16px', color: 'var(--text-dark)', letterSpacing: '0.5px' }}>{s.tai_account || '005003818401'}</strong>
              </div>
              <div style={{ padding: '6px 0', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Account Name: PAAV Gitombo Community School
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Image
                src="/images/campus/donate-tai-sacco.jpg"
                alt="Tai Sacco M-Pesa Payment Details"
                width={300}
                height={200}
                style={{ width: '100%', maxHeight: '160px', objectFit: 'contain', borderRadius: '6px' }}
              />
            </div>
          </div>

          {/* EQUITY BANK */}
          <div style={{
            background: 'var(--soft-bg)',
            border: '2px solid var(--border-grey)',
            borderRadius: '10px',
            padding: '28px',
            position: 'relative',
            transition: 'transform 0.2s',
            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                background: '#A32A29',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                <i className="fa-solid fa-building-columns" />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '18px', color: 'var(--text-dark)' }}>Equity Bank &bull; Paybill</h4>
                <small style={{ color: 'var(--text-muted)' }}>Direct Bank Transfer / Paybill</small>
              </div>
            </div>

            <div style={{ background: '#ffffff', borderRadius: '8px', padding: '16px', border: '1px solid var(--border-grey)', marginBottom: '18px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Business No. (Paybill):</span>
                <strong style={{ fontSize: '17px', color: 'var(--primary-red)', letterSpacing: '1px' }}>{s.equity_paybill || '247247'}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Account No.:</span>
                <strong style={{ fontSize: '16px', color: 'var(--text-dark)', letterSpacing: '0.5px' }}>{s.equity_account || '0721674622'}</strong>
              </div>
              <div style={{ padding: '6px 0', fontSize: '12px', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                Account Name: PAAV Gitombo Community School
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <Image
                src="/images/campus/donate-equity-bank.jpg"
                alt="Equity Bank Payment Details"
                width={300}
                height={200}
                style={{ width: '100%', maxHeight: '160px', objectFit: 'contain', borderRadius: '6px' }}
              />
            </div>
          </div>

          {/* INTERNATIONAL 501(c)(3) GIVING */}
          <div style={{
            background: 'var(--soft-bg)',
            border: '2px solid var(--gold-accent)',
            borderRadius: '10px',
            padding: '28px',
            position: 'relative',
            boxShadow: '0 4px 12px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: '8px',
                background: 'var(--gold-accent)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px'
              }}>
                <i className="fa-solid fa-earth-americas" />
              </div>
              <div>
                <h4 style={{ margin: 0, fontSize: '18px', color: 'var(--text-dark)' }}>International Donors (USA / Global)</h4>
                <small style={{ color: 'var(--text-muted)' }}>Tax-Deductible 501(c)(3) Partner</small>
              </div>
            </div>

            <div style={{ background: '#ffffff', borderRadius: '8px', padding: '16px', border: '1px solid var(--border-grey)', marginBottom: '18px' }}>
              <p style={{ fontSize: '14px', lineHeight: 1.6, color: '#444', margin: 0 }}>
                Supporters in the United States and abroad can donate online through our registered non-profit partner, <strong>Hope Gitombo</strong>, via ColoradoGives. All contributions are US tax-deductible.
              </p>
            </div>

            <a
              href={s.donate_international_url || 'https://www.coloradogives.org/donate/Paav-gitombo'}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
              style={{ display: 'block', textAlign: 'center', padding: '12px 20px', borderRadius: '6px' }}
            >
              <i className="fa-solid fa-arrow-up-right-from-square" style={{ marginRight: '8px' }} /> Donate Online via ColoradoGives
            </a>
          </div>
        </div>

        {/* SPONSORSHIP TIERS */}
        <h3 style={{ marginBottom: '12px' }}>Child Sponsorship &amp; Pillar Programs</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '25px', fontSize: '15px' }}>
          When you sponsor a child at PAAV-Gitombo, you aren&apos;t just paying tuition — you provide security, nourishment, health, and a spiritual foundation that breaks generational cycles of rural poverty.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px', marginBottom: '50px' }}>
          <div style={{ background: '#ffffff', border: '1px solid var(--border-grey)', borderRadius: '8px', padding: '24px', borderTop: '4px solid var(--primary-red)' }}>
            <h4 style={{ color: 'var(--primary-red)', marginBottom: '10px' }}>Day Scholar Education</h4>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '10px' }}>KES 12,000 <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>/ term</span></div>
            <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.6 }}>
              Covers full tuition, textbook access, CBC project materials, daily mid-morning porridge, and lunch.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid var(--border-grey)', borderRadius: '8px', padding: '24px', borderTop: '4px solid var(--gold-accent)' }}>
            <h4 style={{ color: 'var(--gold-dark)', marginBottom: '10px' }}>Secondary / College Sponsorship</h4>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '10px' }}>KES 35,000 <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>/ term</span></div>
            <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.6 }}>
              Supports an academically gifted PAAV graduate attending an external secondary school or college across Kenya under our 100% Sponsorship Program.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid var(--border-grey)', borderRadius: '8px', padding: '24px', borderTop: '4px solid #2E7D32' }}>
            <h4 style={{ color: '#2E7D32', marginBottom: '10px' }}>Uniforms &amp; Learning Kit</h4>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '10px' }}>KES 8,500 <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>one-off</span></div>
            <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.6 }}>
              Complete school uniform crafted by our in-house grandmothers (Rachel &amp; Miriam), sweaters, shoes, school bag, and exercise books.
            </p>
          </div>

          <div style={{ background: '#ffffff', border: '1px solid var(--border-grey)', borderRadius: '8px', padding: '24px', borderTop: '4px solid #1565C0' }}>
            <h4 style={{ color: '#1565C0', marginBottom: '10px' }}>Feeding &amp; Nutrition Fund</h4>
            <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--text-dark)', marginBottom: '10px' }}>KES 5,000 <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--text-muted)' }}>/ month</span></div>
            <p style={{ fontSize: '14px', color: '#555', lineHeight: 1.6 }}>
              Provides nutritious hot lunches, clean drinking water, and fresh farm produce from our 4K Club agriculture plots.
            </p>
          </div>
        </div>

        {/* QUESTIONS OR DIRECT INQUIRIES */}
        <div style={{ background: 'var(--soft-bg)', padding: '30px', borderRadius: '8px', textAlign: 'center', border: '1px solid var(--border-grey)' }}>
          <h4 style={{ marginBottom: '10px', color: 'var(--text-dark)' }}>Have Questions or Want to Sponsor a Specific Child?</h4>
          <p style={{ fontSize: '15px', color: 'var(--text-muted)', maxWidth: '650px', margin: '0 auto 20px', lineHeight: 1.6 }}>
            Our Founder, Wanjiru Mukunga, and Headteacher, Samuel Kivwalu, would be honored to speak with you personally, share learner profiles, or arrange a campus visit to Gitombo &apos;B&apos;.
          </p>
          <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href={`tel:${(s.phone || '+254758922915').replace(/\s+/g, '')}`} className="btn-primary" style={{ padding: '10px 22px' }}>
              <i className="fa-solid fa-phone" style={{ marginRight: '8px' }} /> Call {s.phone || '+254 758 922 915'}
            </a>
            <a href={s.whatsapp_url || 'https://wa.me/254758922915'} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '10px 22px' }}>
              <i className="fa-brands fa-whatsapp" style={{ marginRight: '8px', color: '#25D366' }} /> WhatsApp Us
            </a>
            <Link href="/contact" className="btn-secondary" style={{ padding: '10px 22px' }}>
              <i className="fa-solid fa-envelope" style={{ marginRight: '8px' }} /> Contact Admissions
            </Link>
          </div>
        </div>

      </div>
    </Page>
  );
}
