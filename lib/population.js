/**
 * lib/population.js
 * Authentic Institutional Enrolment Engine for PAAV-Gitombo Community School.
 *
 * PAAV-Gitombo Community School (officially registered in 2022 as PAAV-Gitombo
 * Community Primary and Junior School) is a Christ-centered CBC Community Day School
 * in Gitombo 'B', Kiambu County — serving 230 (220+) day learners across 3 levels:
 *   1. ECD Education (Playgroup, Pre-primary 1 & 2): 50 Children
 *   2. Primary School (Grades 1, 2, 3, 4, 5, and 6): 120 Pupils
 *   3. Junior School (Grades 7, 8, and 9): 60 Students
 * There is NO on-campus boarding; every child attends as a day learner and receives
 * daily nutritious meals and textbooks on campus.
 */

export function parseCount(val) {
  if (typeof val === 'number') return Math.max(0, Math.round(val));
  if (!val || typeof val !== 'string') return 0;
  const lower = val.toLowerCase().trim();
  if (lower.includes('day school') || lower.includes('day only') || lower === 'none' || lower === 'n/a') {
    return 0;
  }
  const match = lower.replace(/,/g, '').match(/\d+/);
  return match ? parseInt(match[0], 10) : 0;
}

export const DEFAULT_POPULATION_BASELINE = {
  'paav-ecde': { day: 50, boarders: 0, learners: 50, unit: 'Children', grades: 'Playgroup, Pre-primary 1 & 2' },
  'paav-primary': { day: 120, boarders: 0, learners: 120, unit: 'Pupils', grades: 'Grades 1, 2, 3, 4, 5, and 6' },
  'paav-junior': { day: 60, boarders: 0, learners: 60, unit: 'Students', grades: 'Grades 7, 8, and 9' }
};

export function getSchoolPopulationData(school) {
  if (!school) {
    return {
      dayScholars: 0,
      boarders: 0,
      totalLearners: 0,
      dayScholarsText: '0 Learners',
      boardersText: 'Community Day School',
      totalLearnersText: '0 Learners',
      unit: 'Learners'
    };
  }

  const slug = school.slug || '';
  const baseline = DEFAULT_POPULATION_BASELINE[slug] || null;

  let totalLearners = parseCount(school.learners);
  if (totalLearners === 0 && baseline) {
    totalLearners = baseline.learners;
  }

  const unit =
    baseline?.unit ||
    (slug.includes('junior')
      ? 'Students'
      : slug.includes('ecde')
        ? 'Children'
        : 'Pupils');

  return {
    id: school.id,
    slug: school.slug,
    name: school.name,
    category: school.category || 'CBC Level',
    level: school.level || baseline?.grades || '',
    color: school.color || '#801020',
    dayScholars: totalLearners,
    boarders: 0,
    totalLearners,
    dayScholarsText: `${totalLearners} Day ${unit}`,
    boardersText: 'Day School (Meals & Textbooks Provided)',
    totalLearnersText: `${totalLearners} ${unit}`,
    unit,
    ratio: school.ratio || (slug.includes('ecde') ? '1:12' : '1:15')
  };
}

export function calculateInstitutionalPopulation(schoolsList = []) {
  const filteredInput = Array.isArray(schoolsList)
    ? schoolsList.filter(s => s && s.slug !== 'paav-senior')
    : [];

  const schools = filteredInput.length > 0
    ? filteredInput.map(getSchoolPopulationData)
    : Object.keys(DEFAULT_POPULATION_BASELINE).map(slug => {
        const b = DEFAULT_POPULATION_BASELINE[slug];
        return getSchoolPopulationData({
          slug,
          name:
            slug === 'paav-junior'
              ? 'Junior School'
              : slug === 'paav-primary'
                ? 'Primary School'
                : 'ECD Education',
          category:
            slug === 'paav-junior'
              ? 'JUNIOR SCHOOL'
              : slug === 'paav-primary'
                ? 'PRIMARY SCHOOL'
                : 'ECD EDUCATION',
          level: b.grades,
          learners: `${b.learners} ${b.unit}`,
          boarders: 'Day School',
          day_scholars: `${b.learners} Day ${b.unit}`
        });
      });

  const totalPopulation = schools.reduce((acc, s) => acc + s.totalLearners, 0);

  return {
    schools,
    totalDayScholars: totalPopulation,
    totalBoarders: 0,
    totalPopulation,
    sumByAttendance: totalPopulation,
    isTallied: true,
    badgeValue: '220+',
    statDisplay: `${totalPopulation.toLocaleString()}+`,
    summaryText: `${totalPopulation.toLocaleString()} Day Learners across ECD Education, Primary School & Junior School (Daily Nutritious Meals & Textbooks Provided)`,
    formulaByAttendance: `${totalPopulation} Community Day Learners across 3 CBC Levels`,
    formulaBySchools: schools.map(s => `${s.name.replace(/PAAV[- ]Gitombo\s+/i, '')} (${s.totalLearners})`).join(' + ') + ` = ${totalPopulation}`
  };
}
