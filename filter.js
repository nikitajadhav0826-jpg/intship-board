/* Pure functions for the internship board: no DOM, so they are easy to test.
   In the browser they are available as window.Board; in Node tests they are require()d.
   Run the tests with:  node --test        (Node 22.13 or newer, no packages needed) */
(function (root) {
  'use strict';

  /** Lower-case and trim. null or undefined become "". */
  function normalise(text) {
    if (text === null || text === undefined) return '';
    return String(text).trim().toLowerCase();
  }

  /** True when the query is empty, or appears in the title, the domain or any skill (ignore case). */
  function matchesQuery(item, query) {
    const q = normalise(query);
    if (q === '') return true;
    const haystack = [item.title, item.domain, ...(item.skills || [])];
    return haystack.some((value) => normalise(value).includes(q));
  }

  /**
   * filters = { query, domain, mode }. "all" (or a missing value) means "any".
   * Return a NEW array; never change the list you were given.
   */
  function filterInternships(list, filters) {
    const f = filters || {};
    const anyDomain = !f.domain || f.domain === 'all';
    const anyMode = !f.mode || f.mode === 'all';
    return list.filter(
      (item) =>
        matchesQuery(item, f.query) &&
        (anyDomain || item.domain === f.domain) &&
        (anyMode || item.mode === f.mode)
    );
  }

  /** Sorted list of the different values of one key, e.g. uniqueValues(list, "domain"). */
  function uniqueValues(list, key) {
    return [...new Set(list.map((item) => item[key]))].sort((a, b) => String(a).localeCompare(String(b)));
  }

  /** "0 internships", "1 internship", "12 internships". */
  function countLabel(n) {
    return `${n} ${n === 1 ? 'internship' : 'internships'}`;
  }

  const api = { normalise, matchesQuery, filterInternships, uniqueValues, countLabel };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Board = api;
})(this);
