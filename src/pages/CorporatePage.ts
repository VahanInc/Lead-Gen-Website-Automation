import { Page, Locator, expect } from '@playwright/test';
import { ROUTES } from '../constants/urls';
import { BasePage } from './BasePage';
import { TryNowForm } from './components';

/**
 * /corporate/ — "For Corporates" landing page.
 * Hero + Try Now → client logos → stats → Scale/Reliability/Quality →
 * five AI agents → case studies → cross-links to agencies & job seekers → contact CTA.
 */
export class CorporatePage extends BasePage {
  readonly heroHeading: Locator;
  readonly tryNow: TryNowForm;
  readonly stats: Record<string, Locator>;
  readonly pillarsHeading: Locator;
  readonly pillars: Record<string, Locator>;
  readonly agentsHeading: Locator;
  readonly agents: Record<string, Locator>;
  readonly caseStudiesHeading: Locator;
  readonly caseStudyLinks: Locator;
  readonly somethingElseHeading: Locator;
  readonly agencyPartnerLink: Locator;
  readonly findJobsLink: Locator;
  readonly talkToHiringTeamLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1, name: 'Blue-Collar Hiring That Scales With You' });
    this.tryNow = new TryNowForm(page);
    const p = (t: string) => page.getByText(t, { exact: true });
    this.stats = {
      workersPlaced: p('workers placed'),
      cities: p('cities'),
      network: p('workers in our network'),
      efficiency: p('higher recruitment efficiency'),
    };
    this.pillarsHeading = page.getByRole('heading', { level: 2, name: /Hiring Comes Down To Three Things/ });
    this.pillars = { scale: p('Scale'), reliability: p('Reliability'), quality: p('Quality') };
    this.agentsHeading = page.getByRole('heading', { level: 2, name: 'AI Agents Automating The Entire Hiring Process' });
    this.agents = {
      sourcing: p('Intelligent Sourcing'),
      screening: p('Smart Screening'),
      matching: p('Best-fit Matching'),
      retention: p('Retention Intelligence'),
      engagement: p('Engagement Automation'),
    };
    this.caseStudiesHeading = page.getByRole('heading', { level: 2, name: /Case Studies And Testimonials/ });
    this.caseStudyLinks = page.getByRole('link', { name: 'Read the case study' });
    this.somethingElseHeading = page.getByRole('heading', { level: 2, name: 'Looking For Something Else?' });
    this.agencyPartnerLink = page.getByRole('link', { name: 'Become a Recruitment Agency Partner' });
    this.findJobsLink = page.getByRole('link', { name: 'Find Jobs Near You' });
    this.talkToHiringTeamLink = page.getByRole('link', { name: 'Talk To Our Hiring Team' });
  }

  async goto() {
    await this.page.goto(ROUTES.corporate, { waitUntil: 'domcontentloaded' });
    await expect(this.heroHeading).toBeVisible({ timeout: 15_000 });
  }
}
