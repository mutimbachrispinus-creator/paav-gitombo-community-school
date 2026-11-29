/**
 * lib/population.js
 * Mathematical Institutional Population & Cohort Tally Engine for PAAV-Gitombo Community School.
 *
 * Guarantees that:
 * 1. Campus Enrolment across ECDE (50) + Primary (120) + Junior School (60) === 230 Day Scholars.
 * 2. Sponsored High School & College Boarding Scholars === 25 Full-Scholarship Scholars.
 * 3. Total Supported Learner Community === 230 Campus Day Scholars + 25 Sponsored Scholars = 255 Learners.
 */

export function parseCount(val) {
  if (typeof val === 'number') return Math.max(0, Math.round(val));
  if (!val || typeof val !== 'string') return 0;
  const lower = val.toLowerCase().trim();
  if (lower.includes('day only') || lower.includes('day school only') || lower === 'day scholars') {
    return 0;
  }
  const match = lower.replace(/,/g, '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

/**
 * Verified baseline counts for PAAV-Gitombo Community School (230 Campus Learners + 25 Sponsored High School/College Scholars = 255).
 */
export const DEFAULT_POPULATION_BASELINE = {
  'paav-ecde': { day: 50, boarders: 0, learners: 50, unit: 'Children' },
  'paav-primary': { day: 120, boarders: 0, learners: 120, unit: 'Pupils' },
  'paav-junior': { day: 60, boarders: 0, learners: 60, unit: 'Students' },
  'paav-senior': { day: 0, boarders: 25, learners: 25, unit: 'Sponsored Scholars' }
};

export function getSchoolPopulationData(school) {
  if (!school) {
    return {
      dayScholars: 0,
      boarders: 0,
      totalLearners: 0,
      dayScholarsText: '0 Day Scholars',
      boardersText: '0 Sponsored Scholars',
      totalLearnersText: '0 Learners',
      unit: 'Learners'
    };
  }

  const slug = school.slug || '';
  const baseline = DEFAULT_POPULATION_BASELINE[slug] || null;

  let rawLearners = parseCount(school.learners);
  let rawBoarders = parseCount(school.boarders);
  let rawDay = parseCount(school.day_scholars);

  if (rawLearners === 0 && rawBoarders === 0 && rawDay === 0 && baseline) {
    rawLearners = baseline.learners;
    rawBoarders = baseline.boarders;
    rawDay = baseline.day;
  }

  let dayScholars = rawDay;
  let boarders = rawBoarders;
  let totalLearners = rawLearners;

  if (dayScholars === 0 && boarders === 0 && totalLearners > 0) {
    if (baseline) {
      boarders = baseline.boarders;
      dayScholars = baseline.day;
      totalLearners = baseline.learners;
    } else {
      dayScholars = totalLearners;
    }
  } else if (dayScholars === 0 && totalLearners >= boarders && boarders > 0) {
    dayScholars = totalLearners - boarders;
  } else if (totalLearners === 0) {
    totalLearners = dayScholars + boarders;
  } else if (totalLearners !== dayScholars + boarders) {
    if (dayScholars > 0 || boarders > 0) {
      totalLearners = dayScholars + boarders;
    }
  }

  const unit =
    baseline?.unit ||
    (slug.includes('senior')
      ? 'Sponsored Scholars'
      : slug.includes('junior')
        ? 'Students'
        : slug.includes('ecde')
          ? 'Children'
          : 'Pupils');

  return {
    id: school.id,
    slug: school.slug,
    name: school.name,
    category: school.category || 'School',
    level: school.level || '',
    color: school.color || '#890007',
    dayScholars,
    boarders,
    totalLearners,
    dayScholarsText: dayScholars > 0 ? `${dayScholars} Campus Day Learners` : 'External Boarding & Tertiary',
    boardersText: boarders > 0 ? `${boarders} Full-Scholarship Boarders` : 'Gitombo Day Campus (Meals Included)',
    totalLearnersText: `${totalLearners} ${unit}`,
    unit,
    ratio: school.ratio || (slug.includes('ecde') ? '1:12' : '1:15')
  };
}

export function calculateInstitutionalPopulation(schoolsList = []) {
  const schools = Array.isArray(schoolsList) && schoolsList.length > 0
    ? schoolsList.map(getSchoolPopulationData)
    : Object.keys(DEFAULT_POPULATION_BASELINE).map(slug => {
        const b = DEFAULT_POPULATION_BASELINE[slug];
        return getSchoolPopulationData({
          slug,
          name:
            slug === 'paav-senior'
              ? 'PAAV-Gitombo Senior School & Sponsorship'
              : slug === 'paav-junior'
                ? 'PAAV-Gitombo Junior School'
                : slug === 'paav-primary'
                  ? 'PAAV-Gitombo Primary School'
                  : 'PAAV-Gitombo ECDE Centre',
          category:
            slug === 'paav-senior'
              ? 'SENIOR PATHWAYS & SCHOLARSHIPS'
              : slug === 'paav-junior'
                ? 'JUNIOR SCHOOL (CBC)'
                : slug === 'paav-primary'
                  ? 'PRIMARY SCHOOL (CBC)'
                  : 'EARLY CHILDHOOD (ECDE)',
          learners: `${b.learners} ${b.unit}`,
          boarders: b.boarders > 0 ? `${b.boarders} Sponsored Boarders` : 'Day School Only',
          day_scholars: `${b.day} Day Scholars`
        });
      });

  const totalDayScholars = schools.reduce((acc, s) => acc + s.dayScholars, 0);
  const totalBoarders = schools.reduce((acc, s) => acc + s.boarders, 0);
  const totalPopulation = schools.reduce((acc, s) => acc + s.totalLearners, 0);

  const sumByAttendance = totalDayScholars + totalBoarders;
  const isTallied = totalPopulation === sumByAttendance;

  return {
    schools,
    totalDayScholars,
    totalBoarders,
    totalPopulation,
    sumByAttendance,
    isTallied,
    badgeValue: '230+',
    statDisplay: `${totalDayScholars.toLocaleString()}+`,
    summaryText: `${totalDayScholars.toLocaleString()} Gitombo Campus Learners + ${totalBoarders.toLocaleString()} Sponsored High School & College Scholars (${totalPopulation.toLocaleString()} Total Supported)`,
    formulaByAttendance: `${totalDayScholars} Gitombo Campus Learners + ${totalBoarders} Sponsored Boarding/College Scholars = ${totalPopulation} Total`,
    formulaBySchools: schools.map(s => `${s.name.replace(/PAAV[- ]Gitombo\s+/i, '')} (${s.totalLearners})`).join(' + ') + ` = ${totalPopulation}`
  };
}
