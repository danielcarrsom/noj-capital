export type TermsSubsection = {
  id: string;
  title?: string;
  paragraphs: string[];
};

export type TermsSection = {
  number: number;
  title: string;
  subsections?: TermsSubsection[];
  paragraphs?: string[];
  /** Section 14 disclaimers — slightly smaller type */
  allCaps?: boolean;
};

export type TermsMeta = {
  effectiveDate: string;
  lastUpdated: string;
  version: string;
  sectionCount: number;
  pageTitle: string;
  backLink: string;
  lastUpdatedLabel: string;
  effectiveDateLabel: string;
  versionLabel: string;
};

export const TERMS_META: TermsMeta = {
  effectiveDate: "May 20, 2026",
  lastUpdated: "May 20, 2026",
  version: "1.0 — Beta",
  sectionCount: 21,
  pageTitle: "NOJ CAPITAL — TERMS AND CONDITIONS",
  backLink: "← Back",
  lastUpdatedLabel: "Last Updated:",
  effectiveDateLabel: "Effective Date:",
  versionLabel: "Version:"
};

export const TERMS_SECTIONS: TermsSection[] = [
  {
    number: 1,
    title: "ACCEPTANCE OF TERMS",
    paragraphs: [
      'By accessing or using the NOJ Capital platform, website, mobile application, or any related services (collectively, the "Platform"), you ("User," "you," or "your") agree to be bound by these Terms and Conditions ("Terms"), our Privacy Policy, and any additional terms applicable to specific features of the Platform. If you do not agree to these Terms in their entirety, you must immediately discontinue all use of the Platform.',
      'These Terms constitute a legally binding agreement between you and NOJ Capital ("NOJ Capital," "we," "us," or "our"). Your continued use of the Platform following any modification to these Terms constitutes your acceptance of the revised Terms.'
    ]
  },
  {
    number: 2,
    title: "BETA VERSION DISCLOSURE",
    subsections: [
      {
        id: "2.1",
        title: "Beta Status.",
        paragraphs: [
          'The Platform is currently offered as a beta version ("Beta"). The Beta is an early-access, pre-release version of the Platform that is still undergoing development, testing, and quality assurance.'
        ]
      },
      {
        id: "2.2",
        title: "No Guarantee of Availability.",
        paragraphs: [
          "NOJ Capital makes no representation or warranty that the Beta will be available at any particular time, that access will be uninterrupted, or that the Beta will be continued or made available in any form after the beta testing period concludes."
        ]
      },
      {
        id: "2.3",
        title: "Changes Without Notice.",
        paragraphs: [
          "Features, functionality, pricing, user interfaces, data structures, and any other aspect of the Platform may be modified, suspended, or discontinued at any time during the Beta period without prior notice to users."
        ]
      },
      {
        id: "2.4",
        title: "Data During Beta.",
        paragraphs: [
          "Data entered into the Platform during the Beta period may be deleted, reset, or migrated at NOJ Capital's sole discretion. NOJ Capital strongly recommends maintaining independent copies of all documents, information, and data submitted to the Platform."
        ]
      },
      {
        id: "2.5",
        title: "No Compensation.",
        paragraphs: [
          "Access to the Beta is provided at NOJ Capital's discretion. Users have no right to compensation, refund, or continued access by virtue of participating in the Beta."
        ]
      },
      {
        id: "2.6",
        title: "Feedback.",
        paragraphs: [
          "By using the Beta, you grant NOJ Capital a perpetual, irrevocable, royalty-free, worldwide license to use, reproduce, modify, and incorporate any feedback, suggestions, or ideas you provide regarding the Platform, without any obligation of compensation or attribution to you."
        ]
      }
    ]
  },
  {
    number: 3,
    title: "ELIGIBILITY",
    subsections: [
      {
        id: "3.1",
        title: "Age Requirement.",
        paragraphs: ["You must be at least 18 years of age to access or use the Platform."]
      },
      {
        id: "3.2",
        title: "Legal Capacity.",
        paragraphs: [
          "You represent and warrant that you have the legal capacity to enter into a binding agreement and that you are not prohibited from doing so under any applicable law."
        ]
      },
      {
        id: "3.3",
        title: "Geographic Restrictions.",
        paragraphs: [
          "The Platform is intended primarily for use by founders, entrepreneurs, and investors operating in or focused on Latin America. NOJ Capital makes no representation that the Platform is appropriate or available for use in all jurisdictions. You are responsible for compliance with local laws and regulations applicable to your use of the Platform."
        ]
      },
      {
        id: "3.4",
        title: "Entity Use.",
        paragraphs: [
          'If you access the Platform on behalf of a company, organization, or other legal entity, you represent and warrant that you have the authority to bind that entity to these Terms, and all references to "you" shall refer to both you individually and that entity.'
        ]
      }
    ]
  },
  {
    number: 4,
    title: "PLATFORM DESCRIPTION AND NATURE OF SERVICES",
    subsections: [
      {
        id: "4.1",
        title: "General Description.",
        paragraphs: [
          'NOJ Capital is a financial technology platform that provides tools and services to assist entrepreneurs and founders in preparing documentation, obtaining readiness assessments, and accessing an investor marketplace (collectively, the "Services").'
        ]
      },
      {
        id: "4.2",
        title: "Not a Financial Institution.",
        paragraphs: [
          "NOJ Capital is not a bank, broker-dealer, investment adviser, financial adviser, accountant, attorney, or any other regulated financial or legal professional. The Platform does not provide banking services, accept deposits, hold funds, execute transactions, or provide regulated financial services of any kind."
        ]
      },
      {
        id: "4.3",
        title: "Not a Securities Exchange.",
        paragraphs: [
          "The Platform is not a securities exchange, alternative trading system, or regulated marketplace. No securities transactions are executed through the Platform."
        ]
      },
      {
        id: "4.4",
        title: "Informational Purposes Only.",
        paragraphs: [
          "All content, scores, reports, analyses, ratings, documents, and information generated by or available through the Platform are provided for informational and organizational purposes only."
        ]
      }
    ]
  },
  {
    number: 5,
    title: "NOJ SCORE — SPECIFIC TERMS",
    subsections: [
      {
        id: "5.1",
        title: "Nature of the NOJ Score.",
        paragraphs: [
          'The NOJ Readiness Score ("NOJ Score") is a proprietary metric generated by NOJ Capital\'s artificial intelligence systems. The NOJ Score is intended solely as an organizational and preparedness assessment tool.'
        ]
      },
      {
        id: "5.2",
        title: "Not Investment Advice.",
        paragraphs: [
          "The NOJ Score does not constitute investment advice, a recommendation to invest or not invest in any company, an endorsement of any company or founder, a guarantee of investment readiness, or a prediction of future performance or success."
        ]
      },
      {
        id: "5.3",
        title: "Limitations.",
        paragraphs: [
          "The NOJ Score is based solely on information provided by users and the completeness of documentation submitted to the Platform. NOJ Capital does not independently audit, verify, or authenticate the accuracy of the underlying information used to generate the NOJ Score."
        ]
      },
      {
        id: "5.4",
        title: "No Reliance.",
        paragraphs: [
          "Neither founders nor investors should rely solely on the NOJ Score in making any investment, funding, operational, or strategic decision. NOJ Capital expressly disclaims any liability for decisions made in reliance on the NOJ Score."
        ]
      },
      {
        id: "5.5",
        title: "Variability.",
        paragraphs: [
          "The NOJ Score is subject to change based on updates to underlying data, changes to NOJ Capital's scoring methodology, or reassessment of documents and information. Past scores are not indicative of current or future scores."
        ]
      },
      {
        id: "5.6",
        title: "Artificial Intelligence Limitations.",
        paragraphs: [
          "The NOJ Score is generated using artificial intelligence and machine learning technologies that may produce inaccurate, incomplete, or biased results. NOJ Capital makes no warranty as to the accuracy, reliability, or completeness of AI-generated content."
        ]
      }
    ]
  },
  {
    number: 6,
    title: "NOT INVESTMENT ADVICE",
    subsections: [
      {
        id: "6.1",
        title: "Express Disclaimer.",
        paragraphs: [
          "Nothing on the Platform, including but not limited to the NOJ Score, verification reports, investment summaries, marketplace listings, FINPREP library content, AI-generated analyses, investor matching results, or any communication from NOJ Capital, constitutes investment advice, financial advice, legal advice, tax advice, or any other form of professional advice regulated by any governmental or regulatory authority."
        ]
      },
      {
        id: "6.2",
        title: "No Fiduciary Relationship.",
        paragraphs: ["No use of the Platform creates a fiduciary, advisory, or professional relationship between you and NOJ Capital."]
      },
      {
        id: "6.3",
        title: "Independent Professional Advice.",
        paragraphs: [
          "You are strongly encouraged to consult with qualified and licensed legal, financial, tax, and investment professionals before making any investment decision, entering into any funding arrangement, or relying on any information provided through the Platform."
        ]
      },
      {
        id: "6.4",
        title: "Investor Responsibility.",
        paragraphs: [
          "Investors using the Platform are solely responsible for conducting their own independent due diligence on any company, founder, or investment opportunity identified through the Platform. NOJ Capital does not guarantee the accuracy, completeness, or reliability of any information provided by founders through the Platform."
        ]
      },
      {
        id: "6.5",
        title: "Founder Responsibility.",
        paragraphs: [
          "Founders using the Platform are solely responsible for the accuracy, completeness, and lawfulness of all information and documents they submit. NOJ Capital's review and verification processes do not constitute legal, accounting, or regulatory compliance review."
        ]
      }
    ]
  },
  {
    number: 7,
    title: "USER ACCOUNTS",
    subsections: [
      {
        id: "7.1",
        title: "Account Creation.",
        paragraphs: [
          "You must create an account to access certain features of the Platform. You agree to provide accurate, current, and complete information during registration and to maintain the accuracy of such information throughout your use of the Platform."
        ]
      },
      {
        id: "7.2",
        title: "Account Security.",
        paragraphs: [
          "You are solely responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify NOJ Capital immediately at contact information provided on the Platform upon becoming aware of any unauthorized use of your account or any other breach of security."
        ]
      },
      {
        id: "7.3",
        title: "One Account Per User.",
        paragraphs: [
          "You may not create or maintain more than one account. Accounts are non-transferable and may not be sold, assigned, or transferred to any third party."
        ]
      },
      {
        id: "7.4",
        title: "Account Suspension and Termination.",
        paragraphs: [
          "NOJ Capital reserves the right to suspend, restrict, or terminate your account at any time, with or without notice, for any reason, including but not limited to violation of these Terms, suspected fraudulent activity, or inactivity."
        ]
      }
    ]
  },
  {
    number: 8,
    title: "MESSAGING AND COMMUNICATIONS SYSTEM",
    subsections: [
      {
        id: "8.1",
        title: "Platform Messaging.",
        paragraphs: [
          'NOJ Capital provides an in-platform messaging system ("Messaging System") that allows registered users to communicate with other registered users, including founders, investors, and other participants on the Platform. Use of the Messaging System is subject to these Terms and all applicable laws and regulations.'
        ]
      },
      {
        id: "8.2",
        title: "Nature of Communications.",
        paragraphs: [
          "All messages sent through the Messaging System are private communications between registered users. NOJ Capital does not endorse, verify, or take responsibility for the content of any message sent through the Messaging System. Messages do not constitute investment advice, financial advice, or any other form of professional advice."
        ]
      },
      {
        id: "8.3",
        title: "Cold Message Restrictions.",
        paragraphs: [
          "To protect users from unsolicited communications, NOJ Capital implements a connection request system for certain user interactions:",
          "(a) Founders initiating contact with investors who have not previously matched with them may send one (1) introductory message. The receiving investor must approve the connection request before further messages can be exchanged.",
          "(b) Investors initiating contact with founders may do so freely without requiring prior approval.",
          "(c) Users of the same role (founder-to-founder or investor-to-investor) may message each other freely without connection restrictions.",
          "(d) NOJ Capital reserves the right to impose additional rate limits, including a maximum of ten (10) cold outbound connection requests per user per day, to prevent abuse of the Messaging System."
        ]
      },
      {
        id: "8.4",
        title: "Group Messaging.",
        paragraphs: [
          "Users may create group conversations within the Messaging System. By creating or joining a group conversation, you agree that:",
          "(a) All members of the group can view all messages sent within that group;",
          "(b) The group creator is responsible for ensuring that all added members have consented to participate;",
          "(c) Group conversations are subject to the same content restrictions applicable to all Platform communications;",
          "(d) NOJ Capital may remove group conversations or members that violate these Terms without prior notice."
        ]
      },
      {
        id: "8.5",
        title: "Prohibited Messaging Conduct.",
        paragraphs: [
          "You agree not to use the Messaging System to:",
          "(a) Send unsolicited commercial communications, spam, or any form of mass messaging;",
          "(b) Harass, threaten, intimidate, defame, or abuse any other user;",
          "(c) Solicit personal financial information, passwords, or sensitive personal data from any other user;",
          "(d) Impersonate any person or entity or misrepresent your identity, affiliation, or investment credentials;",
          "(e) Transmit any fraudulent investment offers, securities solicitations, or representations that violate applicable securities laws;",
          "(f) Share, distribute, or transmit any content that is unlawful, defamatory, obscene, or otherwise objectionable;",
          "(g) Coordinate or facilitate any transaction, investment, or financial arrangement outside the Platform in a manner designed to circumvent NOJ Capital's Terms or evade applicable regulatory requirements;",
          "(h) Use automated tools, bots, or scripts to send messages or interact with other users through the Messaging System;",
          "(i) Attempt to extract, scrape, or harvest contact information, personal data, or any other information belonging to other users."
        ]
      },
      {
        id: "8.6",
        title: "No Guarantee of Delivery or Storage.",
        paragraphs: [
          "NOJ Capital does not guarantee the delivery, storage, or availability of any message sent through the Messaging System. Messages may be subject to deletion at any time, particularly during the Beta period. You are solely responsible for maintaining records of any important communications conducted through the Messaging System."
        ]
      },
      {
        id: "8.7",
        title: "Message Retention and Deletion.",
        paragraphs: [
          "NOJ Capital reserves the right to retain messages for a reasonable period for legal, regulatory, compliance, and platform safety purposes, even after a user deletes their account or a conversation thread. Upon account termination, your messages may remain visible to other participants in the conversation until those participants also delete the conversation."
        ]
      },
      {
        id: "8.8",
        title: "Monitoring and Safety.",
        paragraphs: [
          "NOJ Capital does not proactively monitor the content of private messages sent through the Messaging System. However, NOJ Capital reserves the right to review, access, and disclose message content where reasonably necessary to:",
          "(a) Comply with applicable law, regulation, or valid legal process;",
          "(b) Investigate potential violations of these Terms or applicable law;",
          "(c) Protect the rights, property, or safety of NOJ Capital, its users, or the public;",
          "(d) Respond to reports of abusive, harmful, or unlawful content submitted by users."
        ]
      },
      {
        id: "8.9",
        title: "Reporting Abuse.",
        paragraphs: [
          "If you receive a message that you believe violates these Terms, you may report it to NOJ Capital at the contact information provided in Section 21 of these Terms. NOJ Capital will review reported content and take appropriate action, which may include warning, suspending, or terminating the offending user's account."
        ]
      },
      {
        id: "8.10",
        title: "Investment Solicitations.",
        paragraphs: [
          "NOJ Capital's Messaging System is not a registered securities exchange, broker-dealer, or investment platform. Any discussion of potential investments, funding opportunities, or financial arrangements that takes place through the Messaging System is solely between the participating users. NOJ Capital is not a party to any such discussions and expressly disclaims any liability arising from investment decisions made or influenced by communications conducted through the Messaging System. Users engaging in investment discussions through the Messaging System are solely responsible for compliance with all applicable securities laws and regulations."
        ]
      },
      {
        id: "8.11",
        title: "Approval and Matching System.",
        paragraphs: [
          "The connection approval and matching features of the Messaging System are provided as a user experience tool only. An investor's approval of a connection request does not constitute an endorsement of the founder, their company, or any investment opportunity. A marketplace match does not constitute a recommendation, guarantee, or representation by NOJ Capital regarding the suitability of any investment or business relationship."
        ]
      },
      {
        id: "8.12",
        title: "Third-Party Communications.",
        paragraphs: [
          "Communications initiated through the Messaging System that continue outside of the Platform (including but not limited to email, telephone, video calls, or in-person meetings) are outside of NOJ Capital's control and are not subject to these Terms. NOJ Capital expressly disclaims any liability for communications, representations, agreements, or transactions that occur outside of the Platform."
        ]
      }
    ]
  },
  {
    number: 9,
    title: "USER OBLIGATIONS AND PROHIBITED CONDUCT",
    subsections: [
      {
        id: "9.1",
        title: "Accurate Information.",
        paragraphs: [
          "You agree to provide only truthful, accurate, and complete information to the Platform. Submission of false, misleading, fabricated, or fraudulent information is strictly prohibited."
        ]
      },
      {
        id: "9.2",
        title: "Prohibited Activities.",
        paragraphs: [
          "You agree not to:",
          "(a) Use the Platform for any unlawful purpose or in violation of any applicable law or regulation;",
          "(b) Submit false, fraudulent, or misleading documents, financial statements, or information;",
          "(c) Impersonate any person or entity or misrepresent your identity, affiliation, or authority;",
          "(d) Attempt to manipulate, reverse engineer, decompile, disassemble, or circumvent any aspect of the Platform;",
          "(e) Use automated tools, bots, scrapers, or other means to access or extract data from the Platform without prior written authorization from NOJ Capital;",
          "(f) Transmit any malicious code, viruses, or harmful content through the Platform;",
          "(g) Violate any intellectual property rights of NOJ Capital or any third party;",
          "(h) Use the Platform to solicit, defraud, or harm any other user;",
          "(i) Engage in any conduct that interferes with or disrupts the integrity, performance, or security of the Platform;",
          "(j) Use the Platform to make any misleading representations to investors, regulators, or any third party;",
          "(k) Access or attempt to access any other user's account or data without authorization."
        ]
      },
      {
        id: "9.3",
        title: "Compliance with Laws.",
        paragraphs: [
          "You are solely responsible for compliance with all applicable laws and regulations in connection with your use of the Platform, including but not limited to securities laws, anti-money laundering laws, data protection laws, and consumer protection laws."
        ]
      }
    ]
  },
  {
    number: 10,
    title: "DOCUMENTS AND DATA",
    subsections: [
      {
        id: "10.1",
        title: "User-Submitted Content.",
        paragraphs: [
          'You retain ownership of all documents, data, and content you submit to the Platform ("User Content"). By submitting User Content, you grant NOJ Capital a limited, non-exclusive, royalty-free license to store, process, display, and use your User Content solely for the purpose of providing the Services.'
        ]
      },
      {
        id: "10.2",
        title: "Accuracy of User Content.",
        paragraphs: [
          "You represent and warrant that all User Content you submit is accurate, complete, and does not violate any applicable law, regulation, or third-party right."
        ]
      },
      {
        id: "10.3",
        title: "Document Storage.",
        paragraphs: [
          "NOJ Capital uses third-party cloud infrastructure to store User Content. While NOJ Capital implements commercially reasonable security measures, it cannot guarantee absolute security of data stored on its Platform."
        ]
      },
      {
        id: "10.4",
        title: "Data Retention.",
        paragraphs: [
          "NOJ Capital reserves the right to delete User Content at any time, particularly during the Beta period. You are solely responsible for maintaining backup copies of all documents and data submitted to the Platform."
        ]
      },
      {
        id: "10.5",
        title: "Aggregate Data.",
        paragraphs: [
          "NOJ Capital may use anonymized, aggregated, and de-identified data derived from Platform usage for research, analytics, product improvement, and benchmarking purposes."
        ]
      }
    ]
  },
  {
    number: 11,
    title: "INTELLECTUAL PROPERTY",
    subsections: [
      {
        id: "11.1",
        title: "NOJ Capital Ownership.",
        paragraphs: [
          "All intellectual property rights in and to the Platform, including but not limited to the NOJ Score methodology, scoring algorithms, software, design, trademarks, trade names, logos, text, graphics, and all other content created by NOJ Capital, are and shall remain the exclusive property of NOJ Capital."
        ]
      },
      {
        id: "11.2",
        title: "Limited License.",
        paragraphs: [
          "NOJ Capital grants you a limited, non-exclusive, non-transferable, revocable license to access and use the Platform solely for your personal or internal business purposes in accordance with these Terms."
        ]
      },
      {
        id: "11.3",
        title: "Restrictions.",
        paragraphs: [
          "You may not copy, modify, distribute, sell, license, reverse engineer, or create derivative works based on any portion of the Platform without prior written consent from NOJ Capital."
        ]
      },
      {
        id: "11.4",
        title: "Third-Party Content.",
        paragraphs: [
          "The FINPREP Library and other sections of the Platform may contain links to or content from third parties. NOJ Capital does not claim ownership of third-party content and makes no representation regarding its accuracy, legality, or appropriateness."
        ]
      }
    ]
  },
  {
    number: 12,
    title: "PRIVACY AND DATA PROTECTION",
    subsections: [
      {
        id: "12.1",
        title: "Privacy Policy.",
        paragraphs: [
          "Your use of the Platform is subject to NOJ Capital's Privacy Policy, which is incorporated into these Terms by reference."
        ]
      },
      {
        id: "12.2",
        title: "Data Processing.",
        paragraphs: [
          "By using the Platform, you consent to the collection, processing, storage, and use of your personal data as described in the Privacy Policy."
        ]
      },
      {
        id: "12.3",
        title: "Third-Party Services.",
        paragraphs: [
          "The Platform uses third-party service providers including but not limited to Supabase for database and authentication services, Stripe for payment processing, and Vercel for hosting. Your use of the Platform is subject to the applicable terms and privacy policies of these third-party providers."
        ]
      },
      {
        id: "12.4",
        title: "Data Location.",
        paragraphs: [
          "Your data may be stored and processed in servers located in the United States or other jurisdictions. By using the Platform, you consent to the transfer of your data to such jurisdictions."
        ]
      }
    ]
  },
  {
    number: 13,
    title: "PAYMENTS AND SUBSCRIPTIONS",
    subsections: [
      {
        id: "13.1",
        title: "Paid Plans.",
        paragraphs: [
          "Certain features of the Platform are available only to users who purchase a paid subscription plan. Subscription fees are charged in advance on a recurring monthly basis."
        ]
      },
      {
        id: "13.2",
        title: "Payment Processing.",
        paragraphs: [
          "All payments are processed through Stripe. By providing payment information, you agree to Stripe's terms of service and authorize NOJ Capital to charge your payment method for applicable subscription fees."
        ]
      },
      {
        id: "13.3",
        title: "No Refunds.",
        paragraphs: [
          "All subscription fees are non-refundable except as required by applicable law. Cancellation of a subscription does not entitle you to a refund of any fees already paid."
        ]
      },
      {
        id: "13.4",
        title: "Price Changes.",
        paragraphs: [
          "NOJ Capital reserves the right to change subscription prices at any time. Price changes will be communicated to existing subscribers with reasonable advance notice."
        ]
      },
      {
        id: "13.5",
        title: "Beta Pricing.",
        paragraphs: [
          "Prices offered during the Beta period are subject to change when the Platform exits Beta. Continued use of the Platform following a price change constitutes acceptance of the new pricing."
        ]
      },
      {
        id: "13.6",
        title: "Taxes.",
        paragraphs: [
          "You are responsible for all applicable taxes, duties, and levies arising from your use of the Platform."
        ]
      }
    ]
  },
  {
    number: 14,
    title: "DISCLAIMERS AND LIMITATION OF LIABILITY",
    allCaps: true,
    subsections: [
      {
        id: "14.1",
        title: "AS-IS Basis.",
        paragraphs: [
          'THE PLATFORM AND ALL SERVICES ARE PROVIDED ON AN "AS IS" AND "AS AVAILABLE" BASIS WITHOUT ANY WARRANTIES OF ANY KIND, EITHER EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, NON-INFRINGEMENT, ACCURACY, COMPLETENESS, OR RELIABILITY.'
        ]
      },
      {
        id: "14.2",
        title: "No Warranty of Results.",
        paragraphs: [
          "NOJ CAPITAL DOES NOT WARRANT THAT USE OF THE PLATFORM WILL RESULT IN INVESTMENT, FUNDING, BUSINESS SUCCESS, OR ANY PARTICULAR OUTCOME. PAST PERFORMANCE OF ANY COMPANY OR SCORE ON THE PLATFORM IS NOT INDICATIVE OF FUTURE RESULTS."
        ]
      },
      {
        id: "14.3",
        title: "Limitation of Liability.",
        paragraphs: [
          "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, NOJ CAPITAL AND ITS OFFICERS, DIRECTORS, EMPLOYEES, AGENTS, AFFILIATES, AND LICENSORS SHALL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING BUT NOT LIMITED TO LOSS OF PROFITS, REVENUE, DATA, GOODWILL, OR BUSINESS OPPORTUNITIES, ARISING OUT OF OR IN CONNECTION WITH YOUR USE OF OR INABILITY TO USE THE PLATFORM, EVEN IF NOJ CAPITAL HAS BEEN ADVISED OF THE POSSIBILITY OF SUCH DAMAGES."
        ]
      },
      {
        id: "14.4",
        title: "Cap on Liability.",
        paragraphs: [
          "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, NOJ CAPITAL'S TOTAL AGGREGATE LIABILITY TO YOU FOR ANY CLAIMS ARISING OUT OF OR RELATING TO THESE TERMS OR YOUR USE OF THE PLATFORM SHALL NOT EXCEED THE GREATER OF (A) THE TOTAL FEES PAID BY YOU TO NOJ CAPITAL IN THE TWELVE MONTHS PRECEDING THE CLAIM, OR (B) ONE HUNDRED UNITED STATES DOLLARS (USD $100)."
        ]
      },
      {
        id: "14.5",
        title: "Essential Basis.",
        paragraphs: [
          "YOU ACKNOWLEDGE THAT THE LIMITATIONS OF LIABILITY SET FORTH IN THIS SECTION ARE A FUNDAMENTAL ELEMENT OF THE BASIS OF THE BARGAIN BETWEEN YOU AND NOJ CAPITAL, AND THAT NOJ CAPITAL WOULD NOT PROVIDE THE PLATFORM WITHOUT SUCH LIMITATIONS."
        ]
      }
    ]
  },
  {
    number: 15,
    title: "INDEMNIFICATION",
    paragraphs: [
      "You agree to indemnify, defend, and hold harmless NOJ Capital and its officers, directors, employees, agents, affiliates, and licensors from and against any and all claims, damages, losses, liabilities, costs, and expenses (including reasonable attorneys' fees) arising out of or relating to: (a) your use of or inability to use the Platform; (b) your breach of these Terms; (c) your violation of any applicable law or regulation; (d) any User Content you submit to the Platform; (e) any misrepresentation made by you to any third party through or in connection with the Platform; or (f) your violation of any third-party rights."
    ]
  },
  {
    number: 16,
    title: "THIRD-PARTY LINKS AND CONTENT",
    paragraphs: [
      "The Platform may contain links to third-party websites, resources, and services, including the FINPREP Library. These links are provided for informational purposes only. NOJ Capital does not endorse, control, or assume any responsibility for the content, accuracy, legality, or practices of any third-party website or resource. Your access and use of third-party websites is at your own risk and subject to the terms and conditions of those websites."
    ]
  },
  {
    number: 17,
    title: "DISPUTE RESOLUTION AND GOVERNING LAW",
    subsections: [
      {
        id: "17.1",
        title: "Governing Law.",
        paragraphs: [
          "These Terms shall be governed by and construed in accordance with the laws of the United Mexican States and, where applicable, the laws of the State of New York, United States, without regard to conflict of law principles."
        ]
      },
      {
        id: "17.2",
        title: "Informal Resolution.",
        paragraphs: [
          "Before initiating any formal legal proceedings, you agree to first attempt to resolve any dispute informally by contacting NOJ Capital in writing and allowing thirty (30) days for a response."
        ]
      },
      {
        id: "17.3",
        title: "Arbitration.",
        paragraphs: [
          "Any dispute, controversy, or claim arising out of or relating to these Terms or the Platform that cannot be resolved informally shall be submitted to binding arbitration in accordance with the rules of the American Arbitration Association (AAA) or such other arbitration body as agreed by the parties."
        ]
      },
      {
        id: "17.4",
        title: "Class Action Waiver.",
        paragraphs: [
          "TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, YOU WAIVE ANY RIGHT TO PARTICIPATE IN A CLASS ACTION LAWSUIT OR CLASS-WIDE ARBITRATION AGAINST NOJ CAPITAL."
        ]
      },
      {
        id: "17.5",
        title: "Jurisdiction.",
        paragraphs: [
          "For any matters not subject to arbitration, you consent to the exclusive jurisdiction of the courts located in New York, New York, United States."
        ]
      }
    ]
  },
  {
    number: 18,
    title: "MODIFICATIONS TO TERMS",
    paragraphs: [
      'NOJ Capital reserves the right to modify these Terms at any time at its sole discretion. When we make material changes, we will update the "Last Updated" date at the top of these Terms and, where appropriate, notify you by email or through a prominent notice on the Platform. Your continued use of the Platform after the effective date of any modification constitutes your acceptance of the revised Terms. If you do not agree to the modified Terms, you must discontinue your use of the Platform immediately.'
    ]
  },
  {
    number: 19,
    title: "TERMINATION",
    subsections: [
      {
        id: "19.1",
        title: "Termination by You.",
        paragraphs: [
          "You may terminate your account at any time by contacting NOJ Capital or using the account deletion feature available within the Platform."
        ]
      },
      {
        id: "19.2",
        title: "Termination by NOJ Capital.",
        paragraphs: [
          "NOJ Capital may suspend or terminate your access to the Platform at any time, with or without cause, with or without notice. Upon termination, your right to use the Platform will immediately cease."
        ]
      },
      {
        id: "19.3",
        title: "Effect of Termination.",
        paragraphs: [
          "Upon termination, all provisions of these Terms that by their nature should survive termination shall survive, including but not limited to Sections 5, 6, 11, 14, 15, and 17."
        ]
      }
    ]
  },
  {
    number: 20,
    title: "GENERAL PROVISIONS",
    subsections: [
      {
        id: "20.1",
        title: "Entire Agreement.",
        paragraphs: [
          "These Terms, together with the Privacy Policy and any other agreements expressly incorporated by reference, constitute the entire agreement between you and NOJ Capital with respect to the Platform and supersede all prior and contemporaneous agreements, representations, and understandings."
        ]
      },
      {
        id: "20.2",
        title: "Severability.",
        paragraphs: [
          "If any provision of these Terms is found to be invalid, illegal, or unenforceable, the remaining provisions shall continue in full force and effect."
        ]
      },
      {
        id: "20.3",
        title: "Waiver.",
        paragraphs: [
          "The failure of NOJ Capital to enforce any right or provision of these Terms shall not constitute a waiver of such right or provision."
        ]
      },
      {
        id: "20.4",
        title: "Assignment.",
        paragraphs: [
          "You may not assign or transfer these Terms or any rights or obligations hereunder without the prior written consent of NOJ Capital. NOJ Capital may assign these Terms without restriction."
        ]
      },
      {
        id: "20.5",
        title: "Force Majeure.",
        paragraphs: [
          "NOJ Capital shall not be liable for any failure or delay in performance resulting from causes beyond its reasonable control, including but not limited to acts of God, natural disasters, war, terrorism, government action, internet outages, or third-party service failures."
        ]
      },
      {
        id: "20.6",
        title: "No Partnership.",
        paragraphs: [
          "Nothing in these Terms shall be construed to create a partnership, joint venture, agency, franchise, or employment relationship between you and NOJ Capital."
        ]
      },
      {
        id: "20.7",
        title: "Language.",
        paragraphs: [
          "These Terms are written in English. In the event of any conflict between an English version and any translation, the English version shall prevail."
        ]
      }
    ]
  },
  {
    number: 21,
    title: "CONTACT INFORMATION",
    paragraphs: [
      "For questions, concerns, or notices regarding these Terms, please contact NOJ Capital at:",
      "NOJ Capital Website: noj-capital.vercel.app",
      "© 2026 NOJ Capital. All rights reserved. Beta Version 1.0."
    ]
  }
];
