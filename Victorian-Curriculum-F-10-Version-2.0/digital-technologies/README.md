# Digital Technologies

## Curriculum

- [Digital Technologies curriculum (VCAA website)](https://f10.vcaa.vic.edu.au/learning-areas/technologies/digital-technologies/introduction)
- [Scope and sequence, Foundation to Level 10 (Word)](<Digital Technologies Foundation–Level 10.docx>)

## Curriculum version

The materials in this folder are based on this version. If VCAA has released a newer one since, check the materials against it.

| | |
| --- | --- |
| Document | Digital Technologies scope and sequence, Foundation to Level 10 |
| Version | Victorian Curriculum F–10 Version 2.0 |
| Released | June 2024 |
| Recorded here | 1 January 2027 |

## Curriculum structure

The curriculum has three strands. They have no sub-strands.

- **Digital Systems and Security**
- **Data, Information and Privacy**
- **Creating Digital Solutions**

Content description codes by year level:

| Strand | Foundation to Level 2 | Levels 3 and 4 | Levels 5 and 6 | Levels 7 and 8 | Levels 9 and 10 |
| --- | --- | --- | --- | --- | --- |
| Digital Systems and Security | VC2TDI2S01 to VC2TDI2S02 | VC2TDI4S01 to VC2TDI4S03 | VC2TDI6S01 to VC2TDI6S03 | VC2TDI8S01 to VC2TDI8S03 | VC2TDI10S01 to VC2TDI10S02 |
| Data, Information and Privacy | VC2TDI2D01 to VC2TDI2D04 | VC2TDI4D01 to VC2TDI4D05 | VC2TDI6D01 to VC2TDI6D06 | VC2TDI8D01 to VC2TDI8D06 | VC2TDI10D01 to VC2TDI10D07 |
| Creating Digital Solutions | VC2TDI2C01 to VC2TDI2C03 | VC2TDI4C01 to VC2TDI4C05 | VC2TDI6C01 to VC2TDI6C05 | VC2TDI8C01 to VC2TDI8C05 | VC2TDI10C01 to VC2TDI10C05 |

## Concept map

Read along each arrow to see how two ideas connect. Dark blue marks the central ideas, light blue the supporting ideas, green the results, and yellow the rules, protections. This map is a teaching summary, not a VCAA document.

```mermaid
flowchart TD
  accTitle: Concept map for Digital Technologies
  accDescr: The three strands connect through data. Digital systems transmit data, data is turned into information, and digital solutions process data.
  subgraph S1[Digital Systems and Security]
    sys["Digital systems:<br>hardware and software"] -->|connect to form| net[Networks]
    sec["Cyber security and<br>authentication"] -->|protect| net
  end
  subgraph S2[Data, Information and Privacy]
    data[Data] -->|is represented using| bin["Symbols, numbers<br>and binary"]
    data -->|is analysed and<br>visualised to create| info[Information]
    data -->|can include| pers[Personal data]
    pers -->|leaves a| foot[Digital footprint]
    priv[Privacy principles] -->|guide the use of| pers
  end
  subgraph S3[Creating Digital Solutions]
    prob[Problems] -->|are defined by| req["Requirements<br>and constraints"]
    req -->|shape| alg[Algorithms]
    req -->|shape| ui["User interface<br>and experience"]
    alg -->|are implemented as| prg[Programs]
    ui -->|is part of| prg
    prg -->|are evaluated against| req
  end
  net -->|transmit| data
  sys -->|run| prg
  prg -->|process| data
  classDef core fill:#1f5a99,stroke:#163f6b,color:#ffffff
  classDef idea fill:#e3eefb,stroke:#1f5a99,color:#10243a
  classDef out fill:#e2f4e8,stroke:#2b7a46,color:#10301c
  classDef rule fill:#fdf0d5,stroke:#a86a00,color:#3a2600
  classDef strand fill:#f6f8fa,stroke:#8c959f,color:#24292f
  class S1,S2,S3 strand
  class sys,data,prg core
  class net,bin,pers,foot,prob,req,alg,ui idea
  class info out
  class sec,priv rule
```

## Folders

Materials are stored by year level.

- [Foundation to Level 2](foundation-to-level-2/README.md)
- [Levels 3 and 4](levels-3-and-4/README.md)
- [Levels 5 and 6](levels-5-and-6/README.md)
- [Levels 7 and 8](levels-7-and-8/README.md)
- [Levels 9 and 10](levels-9-and-10/README.md)

## Source

The scope and sequence is from the Victorian Curriculum F–10 Version 2.0, by the Victorian Curriculum and Assessment Authority (VCAA). It is used for non-commercial purposes under [CC BY-NC 3.0 AU](https://creativecommons.org/licenses/by-nc/3.0/au/). See the [VCAA copyright statement](https://f10.vcaa.vic.edu.au/copyright-statement).
