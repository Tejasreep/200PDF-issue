import type { FieldDefinition } from './types'

/** Form schema for the Indiran et al. Discover Sustainability article. */
export const fieldDefinitions: FieldDefinition[] = [
  { id: 'articleTitle', label: 'Article Title', section: 'Front Matter', placeholder: 'Eco-innovation methodologies: a literature review' },
  { id: 'journalIssue', label: 'Journal / Issue', section: 'Front Matter', placeholder: 'Discover Sustainability (2025) 6:1143' },
  { id: 'doi', label: 'DOI', section: 'Front Matter', placeholder: '10.1007/s43621-025-01621-y' },
  { id: 'leadAuthor', label: 'Lead Author', section: 'Front Matter', placeholder: 'Logaiswari Indiran' },
  { id: 'correspondingAuthor', label: 'Corresponding Author', section: 'Front Matter', placeholder: 'Mustafa Aslan' },
  { id: 'abstractSummary', label: 'Abstract', section: 'Front Matter', placeholder: 'Systematic review of eco-innovation methodologies…' },
  { id: 'keywords', label: 'Keywords', section: 'Front Matter', placeholder: 'Eco-innovation, LCA, EMS, Eco-Design…' },
  { id: 'introductionFocus', label: 'Introduction Focus', section: 'Research Design', placeholder: 'Eco-innovation for circular economy competitiveness' },
  { id: 'methodologySection', label: 'Methodology Section', section: 'Research Design', placeholder: 'Section 2 Methodology' },
  { id: 'searchStrategy', label: 'Search Strategy', section: 'Research Design', placeholder: 'Scopus TITLE-ABS-KEY eco-innovation methodologies' },
  { id: 'timeframe', label: 'Study Timeframe', section: 'Research Design', placeholder: '2008–2024 (15 years)' },
  { id: 'corpusSize', label: 'Initial Corpus Size', section: 'Research Design', placeholder: '291 documents retrieved' },
  { id: 'selectedPapers', label: 'Selected Papers', section: 'Research Design', placeholder: '130 articles included' },
  { id: 'publicationTrend', label: 'Publication Trend Figure', section: 'Findings', placeholder: 'Fig. 2 Historical trend of articles' },
  { id: 'citationsByYear', label: 'Citations by Year', section: 'Findings', placeholder: 'Fig. 3 Publications and citations by year' },
  { id: 'topCountries', label: 'Top Countries', section: 'Findings', placeholder: 'Fig. 4 Top 10 countries by research presence' },
  { id: 'methodComplementarity', label: 'Method Complementarity', section: 'Findings', placeholder: 'LCA + EMS + MCDA used in combination' },
  { id: 'practicalImplications', label: 'Practical Implications', section: 'Closing', placeholder: 'Insights for researchers, businesses, policymakers' },
  { id: 'studyLimitations', label: 'Study Limitations', section: 'Closing', placeholder: 'Scopus-only, English-only, no empirical validation' },
  { id: 'funding', label: 'Funding', section: 'Closing', placeholder: 'Funding statement on page 21' },
]
