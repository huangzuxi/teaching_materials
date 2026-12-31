# Applied Computing

## Curriculum

- [VCE Applied Computing study design (VCAA website)](https://www.vcaa.vic.edu.au/curriculum/vce-curriculum/vce-study-designs/applied-computing/applied-computing)

## Curriculum version

The materials in this folder are based on this version. If VCAA has released a newer one since, check the materials against it.

| | |
| --- | --- |
| Document | VCE Applied Computing Study Design |
| Version | 1.2 |
| Released | June 2026 |
| Accreditation period | Units 1–4, from 1 January 2025 |
| Recorded here | 1 January 2027 |

## Curriculum structure

The unit and area of study titles are from the study design. The topics are short summaries, so use the study design for the full key knowledge and key skills.

### Unit 1: Applied computing

- **Area of Study 1: Data analysis**
  - Data types, data quality, privacy and ethics
  - Databases, SQL and spreadsheets
  - Descriptive statistics
  - Designing and creating data visualisations
- **Area of Study 2: Programming**
  - Data types, data structures and control structures
  - Object-oriented principles: abstraction and encapsulation
  - Design tools, naming conventions and documentation
  - Validation, debugging and testing
  - AI code generators and copyright

### Unit 2: Applied computing

- **Area of Study 1: Innovative solutions**
  - Emerging technologies and their impact
  - Finding user needs, ideation and design
  - Managing, testing and evaluating a project
  - Legislation and ethics, including AI
- **Area of Study 2: Cyber security**
  - Network components, types and communications technology
  - Malware, threats and ways to reduce risk
  - Encryption and ciphers
  - Ethical hacking
  - Legislation and industry frameworks

### Unit 3: Data analytics

- **Area of Study 1: Data analytics**
  - Databases and SQL
  - Extracting, cleansing and manipulating data
  - Statistical analysis, including correlation
  - Designing, building and testing data visualisations
- **Area of Study 2: Data analytics: analysis and design**
  - Research questions and project plans
  - Collecting primary and secondary data
  - Data integrity, privacy and legal requirements
  - Generating and evaluating design ideas

### Unit 4: Data analytics

- **Area of Study 1: Data analytics: development and evaluation**
  - Manipulating and analysing data
  - Developing infographics and dynamic data visualisations
  - Validation, verification and testing
  - Evaluating the solution and the project plan
- **Area of Study 2: Cyber security: data security**
  - Threats to data and information
  - Data integrity and security strategies
  - Legislation, data breaches and ethics
  - Cryptography and disaster recovery

### Unit 3: Software development

- **Area of Study 1: Software development: programming**
  - Data types, data structures and data sources
  - Object-oriented programming
  - Sorting and searching algorithms
  - Validation, debugging and testing
  - Using AI in programming responsibly
- **Area of Study 2: Software development: analysis and design**
  - Project briefs and project plans
  - Requirements, constraints and scope
  - Context, data flow and use case diagrams
  - Software requirements specifications
  - Generating design ideas, user experience and interface design

### Unit 4: Software development

- **Area of Study 1: Software development: development and evaluation**
  - Building efficient and effective solutions
  - Code repositories, APIs, libraries and AI assistants
  - Validation, debugging, and alpha and beta testing
  - Evaluating the solution and the project plan
- **Area of Study 2: Cyber security: secure software development practices**
  - Vulnerabilities and risks in development environments
  - Security controls and threat modelling
  - Legislation and industry frameworks
  - Ethical issues in developing software
  - Improving security practices

## Concept map

Read along each arrow to see how two ideas connect. Dark blue marks the central ideas, light blue the supporting ideas, green the results, and yellow the rules, protections. This map is a teaching summary, not a VCAA document.

```mermaid
flowchart TD
  accTitle: Concept map for VCE Applied Computing
  accDescr: The problem-solving methodology of analysis, design, development and evaluation is used to turn data and requirements into data visualisations and software, protected by cyber security and guided by legislation and ethics.
  need["Problem, need<br>or opportunity"] -->|is investigated in| an[Analysis]
  data[Data] -->|is collected for| an
  an -->|sets requirements for| des[Design]
  des -->|is built in| dev[Development]
  dev -->|is judged in| ev[Evaluation]
  data -->|is stored and queried in| db["Databases and<br>spreadsheets"]
  dev -->|can produce| vis["Data visualisations<br>(Data Analytics)"]
  dev -->|can produce| sw["Software solutions<br>(Software Development)"]
  db -->|supply| vis
  prog["Programming<br>and algorithms"] -->|are used in| dev
  ai["Artificial intelligence and<br>emerging technologies"] -->|support| prog
  ai -->|bring new risks for| cyber[Cyber security]
  cyber -->|protects| data
  cyber -->|protects| sw
  law["Legislation, privacy<br>and ethics"] -->|control the use of| data
  law -->|set expectations for| cyber
  classDef core fill:#1f5a99,stroke:#163f6b,color:#ffffff
  classDef idea fill:#e3eefb,stroke:#1f5a99,color:#10243a
  classDef out fill:#e2f4e8,stroke:#2b7a46,color:#10301c
  classDef rule fill:#fdf0d5,stroke:#a86a00,color:#3a2600
  class an,des,dev,ev core
  class need,data,db,prog,ai idea
  class vis,sw out
  class cyber,law rule
```

## Folders

Materials are stored by unit.

- [Unit 1: Applied computing](unit-1/README.md)
- [Unit 2: Applied computing](unit-2/README.md)
- [Unit 3: Data analytics](unit-3-data-analytics/README.md)
- [Unit 4: Data analytics](unit-4-data-analytics/README.md)
- [Unit 3: Software development](unit-3-software-development/README.md)
- [Unit 4: Software development](unit-4-software-development/README.md)
