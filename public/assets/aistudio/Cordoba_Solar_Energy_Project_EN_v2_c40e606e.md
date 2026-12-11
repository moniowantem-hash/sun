# An Integrated Smart Platform for Solar Energy Systems Management (Pre- & Post-Sale)

**Faculty of Engineering — Department of Informatics Engineering**
**Cordoba Private University**

**Prepared by:** Zakaria Bakir & Hassan Mkhallati

**Supervised by:** Dr. Eng. Kinan Samaan

**Project (1)**

**Academic Year 2026 – 2027**

> **Translator's note:** This is a full English rendering of the Arabic PDF "Qabas – Solar Energy Project" (Cordoba Private University). Figures embedded in the original are included from the `images/` folder; the text inside some figures (e.g., UML diagrams, ERD, flowchart, screenshots) remains in its original language. Section numbers follow the order of the body text; a few headings in the Arabic original had duplicated or inconsistent numbering.

---

## Academic Supervisor's Declaration

This report was prepared by the students Zakaria Bakir and Hassan Mkhallati under my supervision at the Faculty of Engineering, Department of Informatics Engineering, Cordoba Private University. It is part of the requirements for passing the course "Project (1)."

**Signature:**

**Academic Supervisor:**

**Date:**

---

## Abstract

*(This section is left blank in the original document.)*

---

## Table of Contents

- Table of Contents
- **Chapter One: Project Idea and Objectives**
  - 1.1 Introduction
  - 1.2 Project Objectives
  - 1.3 Project Scope
  - 1.4 Thesis Structure
  - 1.5 Detailed Work Plan (Week 1 to Week 16)
  - Conclusion
- **Chapter Two: Theoretical Study and Scientific Concepts of the Project**
  - 2.0 Introduction
  - 2.1 Basic Physics of Photovoltaic Solar Energy and the Semiconductor Effect
  - 2.2 Hierarchy of Photovoltaic Components
  - 2.3 Classification and Types of Solar Panels and Their Thermal Effects
  - 2.4 Engineering Architecture of a Stand-Alone Solar Energy System
  - 2.5 Engineering Calculations and Photovoltaic Design Laws
  - 2.6 The Budget Optimization Problem
  - 2.7 Architecture of the Retrieval-Augmented Generation (RAG) Smart Assistant
  - 2.8 Predictive Load Management Based on Weather Data
  - 2.9 Tools and Technologies That Could Be Used
  - 2.10 Conclusion
- **Chapter Three**
  - 3.1 Related Projects and Competitive Analysis
    - 3.1.1 PVWatts Calculator (National Renewable Energy Laboratory – NREL)
    - 3.1.2 OpenSolar Platform
    - 3.1.3 EnergySage Marketplace
  - 3.2 Strengths and Gaps Addressed by Our Project
  - 3.2 Comparison with Graphical Applications
  - 3.3 Our Platform
  - 3.3 Operational Architecture and User Journey (Customer & Store Workflow)
  - 3.4 Software and Engineering Mechanism of the Interactive Interface
- **References**

---

# Chapter One

# Project Idea and Objectives

## 1.1 Introduction

The electricity outage crisis and the growing shortfall in securing basic energy are among the most prominent contemporary challenges facing individuals and establishments alike. Against this backdrop, photovoltaic solar energy systems have emerged as a sustainable, fundamental solution for meeting daily energy needs. However, the journey of an ordinary citizen, or a non-specialist consumer, toward acquiring and installing a solar system often runs into many technical and financial complications: starting with the difficulty of accurately estimating the size of the loads, through the confusion of choosing the right hardware combination of panels, batteries, and inverters, and ending with a budget shortfall or the inability to match actual needs to the available financial ceiling. In addition, the individual solar energy sector suffers from a complete absence of smart post-installation monitoring tools, which leaves the consumer exposed to misuse of the system, premature battery failure, or the lack of proactive preventive maintenance.

From here, the core idea of this project was born: to bridge the deep gap between academic engineering complexity and the simple practical needs of the end user, by designing and building an intelligent, integrated digital platform for managing the life cycle of solar energy systems (pre- and post-sale). The platform forms an engineering and economic digital umbrella that brings together the customer, suppliers, stores, and installation and maintenance technicians.

The engineering uniqueness of this platform lies in its complete departure from tedious, traditional text questionnaires that ask the user to enter vague numbers and power ratings whose meaning they do not grasp. The project adopts an interactive visual philosophy inspired by well-known engineering simulation programs such as Proteus and AutoCAD, which allow the engineer to drag and drop elements and design building layouts. Likewise, our platform gives the user a unique and very simple experience: representing their home or facility visually by specifying the number of rooms, then choosing the appliances and equipment present in each room (such as air conditioners, refrigerators, lighting, and so on) in a smooth and enjoyable visual way.

As soon as this graphical representation is complete, the platform's internal software engine processes the data in real time: it calculates the instantaneous power and the required daily energy, and dynamically and immediately tells the user the size of the panels and batteries that suit their needs. Moreover, the system features real-time interaction: if the user adds a new appliance (for example, an extra air conditioner), the calculations and drawings update immediately, together with an interactive explanatory notification (such as: "You added an air conditioner, so you now need two additional panels and a larger battery to ensure continuous operation"). This mechanism completely eliminates random guesswork and ensures an accurate engineering design built on solid scientific foundations.

The platform is designed to cover the entire life cycle of the system through three complementary main tracks:

**First: Pre-Sale Phase.** The journey begins by specifying the nature of the facility (a residential house or a commercial shop) in order to set consumption patterns, then moves through the visual load calculator and the entry of detailed specifications and operating times (peak hours, night operation, or continuous 24-hour operation). After that, the "advanced filter" and budget optimization algorithms step in to filter the options according to the user's available financial budget and the available roof area, which determines the maximum number of panels. This phase also includes the "financial savings and return on investment (ROI) calculator," which compares the cost of the system with existing alternatives (such as generator subscriptions or state electricity) in order to determine precisely the time needed to recoup the capital and the amount that will be saved annually.

**Second: Sale and Implementation Phase.** Based on the outputs of the analysis and filtering, the platform presents the optimal combination of hardware and components that fully matches the customer's financial and technical criteria, while allowing the user to browse and choose the certified installation technician in their geographic area. To guarantee an immediate answer to any technical inquiries, an interactive "smart assistant" (ChatBot) has been integrated that answers accurately and professionally.

**Third: Post-Sale and Smart Follow-Up Phase.** The platform's relationship with the customer does not end once the system is installed; it extends to proactive monitoring through integration with global weather interfaces. If cloudy days or storms are forecast, the system sends an immediate alert and guidance on rationalizing consumption so that the battery charge does not run out. In addition, the system provides periodic preventive-maintenance guidance and direct communication channels with technicians for emergencies.

In addition to serving the end consumer, the platform provides a digital operating environment for stores, suppliers, and solar energy professionals. It integrates a broad network of suppliers and allows them to manage their databases, display parts and devices (including both new and used options to serve a wide range of low-income segments), and manage promotional offer systems. Furthermore, the role of "Smart Order Matching" stands out: it automatically pairs the outputs of the customer's filtering with the stores that hold the exactly matching parts, which saves effort and time and creates a reliable, authoritative electronic marketplace for the alternative energy sector.

Thus, the project does not merely offer an ordinary calculation tool; it represents an integrated smart engineering and economic system that solves the most complex problems of selecting, designing, and managing solar energy in an enjoyable, safe, and sustainable visual manner.

## 1.2 Project Objectives

The fundamental purpose of this project is to present an integrated engineering and applied vision that links technology to the needs of the sector. On this basis, the following items review the main objectives the system seeks to achieve:

1. **Computerizing and simplifying load calculation:** Providing an interactive graphical interface based on visually choosing rooms and appliances in order to calculate the required power and capacity with engineering accuracy.
2. **Budget optimization:** Applying constraint-optimization algorithms to propose the best possible system that ensures maximum efficiency within the user's available financial ceiling.

3. **Reliable smart technical support:** Building a technical assistant based on artificial intelligence and a RAG architecture to answer users' technical questions from catalogs and maintenance manuals, without numerical hallucination.
4. **Preventive consumption rationalization:** Reducing the risk of battery charge depletion through smart alerts linked to the forecast weather and the consumption pattern.
5. **Connecting the local market cadre:** Creating a reference marketplace that connects the customer with supplier companies, the used-parts market, and certified maintenance technicians.

## 1.3 Project Scope

The Project Scope defines the comprehensive operational and functional boundaries covered by the platform for managing the entire life cycle of solar energy systems. The project broadly covers two main, complementary tracks:

### First: The Customer Journey Track

This track covers three basic phases that address the user's needs from the moment they consider installing a system until the operation and follow-up stage:

**• Pre-Sale Phase:**

- Specifying the nature of the facility (residential or commercial) and setting consumption patterns.
- Providing an interactive visual interface for specifying rooms and household appliances, together with their technical details and operating times.
- Automatic calculation of the required power and daily energy.
- Advanced filtering based on the financial budget, the size of the loads, and the ceiling on the number of panels that fit on the roof.
- A financial savings and return-on-investment (ROI) calculator, comparing cost against existing alternatives (such as generators or state electricity).

**• Sale Phase:**

- Proposing the suitable system and hardware combination that is compatible with the budget and engineering constraints.
- Browsing and choosing the certified installation technician in the area.
- Providing a smart assistant (ChatBot) for immediate answers to technical inquiries.

**• Post-Sale Phase:**

- Sending proactive smart alerts linked to weather and cloud-cover conditions in order to rationalize consumption and protect the batteries.
- Providing periodic preventive-maintenance guidance (cleaning panels and inverter filters).
- Making direct communication channels with technicians available for emergency maintenance work.

![Figure 1-1: The scope of the project in the pre- and post-sale phases](images/fig_p10.png)

*Figure (1-1): Represents the scope of the project in the pre- and post-sale phases*

### Second: The Store & Supplier Ecosystem Track

This side covers the commercial and economic aspect, to facilitate the purchasing process and integrate the local market:

- **Supplier database management:** Integrating a network of suppliers and technicians while providing a wide range of options for new and used parts.
- **Promotional offers system:** Allowing stores to offer special deals and discounts on components.
- **Smart Order Matching:** Automatically linking the outputs of the customer's filtering and specifications to the store or supplier that holds the exact parts required, in order to facilitate completing the purchase.

![Figure 1-2: The status of stores and suppliers](images/fig_p11.png)

*Figure (1-2): Represents the status of stores and suppliers*

## 1.4 Thesis Structure

This thesis is distributed over four main chapters that are integrated and methodically interconnected, such that each chapter carries the reader from the theoretical and analytical foundation to practical application and engineering results. The following is a brief presentation of what each chapter of this research covers:

**Chapter One: General Introduction and Entry to the Project (Introduction).** This chapter highlights the general framework of the project and the reasons that justify it, diagnosing the existing challenges in the photovoltaic energy sector. It also sets out the strategic objectives and the detailed scope of work (the customer journey and the supplier journey), in addition to reviewing the timeline and the approved work plan for completing the platform.

**Chapter Two: Theoretical Study and Scientific Concepts (Theoretical Background).** This chapter covers the scientific and physical grounding of the photovoltaic phenomenon, and the components of the off-grid (stand-alone) system and their engineering calculations. It also addresses the algorithmic and intelligent aspects adopted in the platform, focusing on the multiple-choice knapsack problem for budget optimization, the retrieval-augmented search architecture of the smart assistant, as well as the weather-forecasting mechanisms used to rationalize consumption.

**Chapter Three: Analytical Study and Engineering Design (Analysis and Design).** This chapter deals with translating the theoretical concepts into an integrated software and engineering structure. It presents the engineering of functional and non-functional requirements, Use Case Diagrams, and the flow of operations through activity and sequence diagrams, and it also covers the design of relational databases and the Entity-Relationship Diagram (ERD), in addition to presenting a comprehensive comparative study with similar software and engineering systems.

## 1.5 Detailed Work Plan (Week 1 to Week 16)

To ensure the project's objectives are achieved within the specified time period, a detailed timetable divided into 16 weeks was drawn up, specifying the interim tasks and the expected deliverables for each week as follows:

- **Week 1:** We will gather the academic references and technical catalogs for solar energy equipment, and define the preliminary functional and non-functional requirements of the project.
  **Deliverables:** Drafting the initial requirements and the theoretical feasibility study of the project.

- **Week 2:** We will complete the full documentation of the theoretical study and scientific concepts of photovoltaic engineering, and prepare the comprehensive system requirements document.
  **Deliverables:** The final requirements document and the fully documented theoretical study of the project.

- **Week 3:** We will complete the engineering analysis phase by drawing use case diagrams and activity diagrams to define user roles.
  **Deliverables:** A file of analysis diagrams and the initial interaction between the users and the system.

- **Week 4:** We will complete the design of the database schema (ERD / Relational Schema) and draw the sequence diagrams, in addition to the precise mathematical formulation of the budget optimization algorithm.
  **Deliverables:** The complete engineering diagram of the data structure and the software blocks.

- **Week 5:** We will complete the design of the structural models and interactive wireframes of the interfaces, and build the interactive graphical load calculator interface (similar to Proteus) that allows rooms and appliances to be chosen visually.
  **Deliverables:** The initial interactive visual design of the load calculator.

- **Week 6:** We will complete the design of the remaining interfaces for the store, the used-parts market, the technician directory, and the control dashboards.
  **Deliverables:** Integrated interactive user interfaces, ready to be connected.

- **Week 7:** We will develop the software backend and build the engineering calculation engine for computing loads, panel power, and battery capacity based on mathematical and physical laws.
  **Deliverables:** A complete, software-tested engineering calculation engine.

- **Week 8:** We will build and activate the database and create the application programming interfaces (APIs) for managing products, offers, and suppliers.
  **Deliverables:** Integrated backend APIs and a working database.

- **Week 9:** We will program the budget optimization algorithm in Python and formulate the voltage-compatibility conditions and financial limits.
  **Deliverables:** The first software version of the component-selection algorithm.

- **Week 10:** We will test the algorithm and verify its results against different budget scenarios, and tune the accuracy of the outputs and recommendations.
  **Deliverables:** A budget optimization engine that gives accurate engineering and financial results.

- **Week 11:** We will compile the technical catalogs and maintenance manuals and split them into text chunks, then convert them into vectors and store them in the vector database.
  **Deliverables:** The vector knowledge base, ready for semantic querying.

- **Week 12:** We will build the smart technical assistant (RAG Technical Bot), connect the knowledge base to the language model, and instruct it with restricted answering instructions.
  **Deliverables:** A working technical chatbot that answers accurately from the catalogs.

- **Week 13:** We will integrate with the weather interface (OpenWeatherMap API) to monitor cloud cover and solar irradiance, and build the logic for sending preventive alerts to rationalize loads.
  **Deliverables:** A smart weather-linked forecasting and alert system.

- **Week 14:** We will complete the comprehensive System Integration between the user interfaces, the software backend, and the artificial intelligence algorithms, and carry out comprehensive system tests.
  **Deliverables:** The integrated, fully working trial version.

- **Week 15:** We will fix software errors, improve performance speed and the responsiveness of the graphical interfaces, and activate the PDF report feature.
  **Deliverables:** The system in its final, stable state, prepared for presentation.

- **Week 16:** We will write the final academic report of the project, design the presentation slides, and prepare for the defense before the doctor and the committee.
  **Deliverables:** The printed final report + the presentation.

## 1.6 Conclusion

Based on what has been reviewed in this chapter, the basic features of the project become clear as an integrated digital solution covering all stages of the life cycle of a solar energy system (before the sale, during it, and after it). Defining the problem, the objectives, and the scope of work forms the solid foundation upon which the rest of the applied and engineering part of this research is built. In light of this introduction, the second chapter is devoted to studying the related systems and the solutions available in the market, in order to identify the technical gaps our platform seeks to address.

---

# Chapter Two

# Theoretical Study and Scientific Concepts of the Project

## 2.0 Introduction

Having reviewed in Chapter One the idea of the project, the reasons for its existence, and its strategic objectives, which seek to build a smart platform for designing and managing solar energy systems, it becomes necessary to found this idea on a solid scientific and engineering base. Accordingly, this chapter is devoted to presenting the theoretical study and the basic scientific concepts upon which the project rests. The chapter begins with a physical analysis of the photovoltaic phenomenon and the behavior of semiconductor materials, passes through the hierarchy of components and the different types of panels and batteries, and arrives at the formulation of complex mathematics and algorithms such as the Multi-Choice Knapsack Problem (MCKP) and the Retrieval-Augmented Generation (RAG) architecture for the smart assistant. Understanding these theoretical foundations is the cornerstone that ensures the platform's interactive interfaces are turned into an accurate and reliable engineering system.

## 2.1 Basic Physics of Photovoltaic Solar Energy and the Semiconductor Effect

The generation of photovoltaic solar energy is based on the physical phenomenon known as the "Photoelectric Effect," in which the energy of light radiation (represented by photons arriving from the sun) is converted directly into electrical energy in the form of direct current (DC), without any moving mechanical parts. This process depends mainly on semiconductor materials, most notably the element silicon, pure and doped with impurities to form a diode junction known as the P-N Junction.

When light photons carrying energy greater than the bandgap energy of silicon, estimated at about 1.11 eV at room temperature, strike the material, the semiconductor absorbs this energy, which frees electrons from the valence band to the conduction band and thereby generates electron-hole pairs. The internal electric field that arises at the depletion region of the P-N junction separates these charges and directs them toward the negative and positive electrodes, so that, as a result, a potential difference and a direct electric current arise that can be harnessed to power loads. The current-voltage characteristics (I-V Characteristics) of the cell are also directly affected by changes in the intensity of solar irradiance and in the operating temperature **[1]**.

## 2.2 Hierarchy of Photovoltaic Components

The structural composition of photovoltaic systems follows a precise hierarchy that ensures the generated electrical power is aggregated and stepped up to suit the required power ratings **[1]**:

- **Solar Cell:** The basic building unit, which produces a small electrical potential difference, typically between 0.5 and 0.6 V under Standard Test Conditions (STC).
- **Solar Panel / PV Module:** Composed of a group of solar cells connected together (in series or in parallel) and encapsulated in protective layers of tempered glass and insulating materials, to ensure resistance to environmental conditions and to produce practical and useful power.
- **Solar Array:** Formed by connecting several solar panels together in a system of strings and branches, to raise the total voltage and electrical power in order to meet the large needs of the facility.

## 2.3 Classification and Types of Solar Panels and Their Thermal Effects

The types of photovoltaic panels available on the market differ according to how the silicon material is manufactured and crystallized, which is directly reflected in their efficiency and thermal behavior **[1]**:

- **Monocrystalline Panels:** Made from a single pure silicon crystal. They are characterized by a high conversion efficiency ranging between 20% and 23%, in addition to excellent performance in low-light conditions and relatively stable behavior against the effects of high temperatures.
- **Polycrystalline Panels:** Made by melting several silicon crystals together. Their efficiency ranges between 15% and 18%, and they are more economical but are affected more strongly by rising temperatures compared with monocrystalline panels.
- **Thin-Film Panels:** Based on depositing very thin layers of semiconductor materials. Their efficiency is between 10% and 13%, and they are characterized by high flexibility and less impact of temperature on their efficiency, although they consume larger roof areas.

## 2.4 Engineering Architecture of a Stand-Alone Solar Energy System

A stand-alone solar system consists of several main parts that integrate from an engineering standpoint to manage, store, and consume energy:

![Figure 2-1: Engineering diagram of energy flow in a solar energy system](images/fig_p18.png)

*Figure (2-1): An engineering diagram of energy flow in a solar energy system*

Figure (2.1) illustrates the path of energy transfer from solar radiation and the panels, through the hybrid inverter and the MPPT charge controller, and on to being directed for storage in the batteries or to supply household loads.

- **Solar Panel:** The primary generator, whose technical capability is determined by standard parameters such as peak power (P_max), open-circuit voltage (V_oc), short-circuit current (I_sc), and the voltage and current at the maximum power point (V_mp, I_mp) **[1]**.
- **MPPT Charge Controller (Maximum Power Point Tracking):** A smart electronic system that adjusts the match between the panel and the battery bank in order to extract the maximum possible energy, thanks to a high conversion efficiency of up to about 98% **[1]**.
- **Hybrid Inverter:** The component responsible for converting the direct current (DC) coming from the panels and the batteries into alternating current (AC) at 220 V and 50 Hz with a pure sine wave, to safely supply household loads **[1]**.
- **Battery Bank:** The electrical energy storage unit, used when the sun is absent. Technically, it divides into traditional gel batteries with a depth of discharge (DoD) of approximately 50%, and modern lithium batteries with high operating efficiency, a longer service life, and a depth of discharge reaching 80%–90% **[1]**.

## 2.5 Engineering Calculations and Photovoltaic Design Laws

Accurate engineering design of any solar system depends on a set of governing equations and approved standards:

**a. Peak Sun Hours (PSH):** The approved engineering measure of the average amount of solar radiation falling per day (in the region, and especially in Syria, it ranges between 5.2 and 5.5 hours/day, expressing an irradiance intensity equivalent to 1000 W/m²).

**b. Equation for calculating the required battery bank capacity [1]:**

$$CAP_{AH} = \frac{E_{night} \times N_{autonomy}}{V_{system} \times DoD \times \mu_{batt}}$$

**c. Equation for calculating the total power of the panel array [1]:**

$$P_{pv} = \frac{E_{total} \times SF}{PSH \times \mu_{system}}$$

Where E_total is the total daily energy consumption, SF is the Safety Factor, and eta_system (μ_system) is the overall efficiency of the system.

## 2.6 The Budget Optimization Problem

From the software and algorithmic standpoint, the recommendation and component-selection system is formulated as a mathematical problem known as the "Multi-Choice Knapsack Problem (MCKP)." This algorithm aims to choose a unique combination from the available component categories (panels, inverters, batteries) such that the objective function for system efficiency is maximized within a financial budget ceiling set in advance:

- **Objective Function:** Maximizing the overall coverage and generation efficiency Z **[1]**:

$$\max Z = \sum_{i \in categories} \sum_{j \in items} x_{ij} \cdot P_{ij}$$

- **Engineering and Financial Constraints:**
  - **Total budget constraint:**

$$\sum_{i}\sum_{j} C_{ij}\, x_{ij} \le B$$

    (where B is the budget available to the user).
  - **Voltage and power compatibility constraint:** V_In = V_Inverter, to ensure stable operation of the circuit.

## 2.7 Architecture of the Retrieval-Augmented Generation (RAG) Smart Assistant

To guarantee accurate and professional answers for the user about technical manuals and catalogs, the system relies on the Retrieval-Augmented Generation (RAG) architecture. This architecture is based on splitting and segmenting the technical documents and catalogs into coherent text passages (Chunking), converting them into numerical vectors using embedding models, and storing them in a vector database (Vector DB). When the user asks any technical question, the system performs a semantic search by computing Cosine Similarity to retrieve the directly relevant texts and documents, and feeds them to the Large Language Model (LLM), which ensures the generation of accurate and reliable answers completely free of numerical hallucination.

## 2.8 Predictive Load Management Based on Weather Data

In the post-sale phase, the system relies on a smart algorithm that integrates with global weather interfaces such as the OpenWeatherMap API to estimate and forecast the amount of future solar generation based on the expected cloud cover and irradiance **[1]**:

$$E_{forecast} = E_{base} \times (1 - \text{Cloud Cover}\% \times \alpha)$$

Where alpha (α) represents the cloud-impact coefficient. Based on these forecasts, the engine sends proactive preventive alerts to the customer on days with an expected drop in generation, to help them rationalize heavy loads and ensure sufficient battery charge throughout the day **[1]**.

## 2.9 Tools and Technologies That Could Be Used

To realize the theoretical ideas and the design algorithms in practice, building the platform requires choosing an integrated set of modern software tools and technologies that ensure high performance, flexibility, and scalability. In this context we review the most prominent technologies, programming languages, and frameworks adopted in developing the system:

### Front-end Architecture

Within the framework of designing the front ends of our smart platform for managing solar energy systems, two main technical tracks can be adopted depending on the nature of the interaction and the required functions. The following is a detail of each option, together with a review of its engineering pros and cons:

#### First: The Modern Frameworks Approach

**Technologies used:** React.js / Vue.js, Tailwind CSS, JavaScript (ES6+).

**How it works:** This track relies on a component-based architecture, in which the customer-journey and supplier-journey interfaces are built as interactive single-page applications, supported by a rapid styling library and the capabilities of modern JavaScript.

1. **Programming language: JavaScript (ES6+)**

   The core and standard programming language of the web. ES6+ refers to the modern standards of the ECMAScript language (ECMAScript 2015 and later).

   *Its role in the project:* It is used to write and activate the interactive programming logic inside the interfaces, ensuring fast and highly efficient data processing between the user and the system.

2. **User-interface framework/library: React.js / Vue.js**

   - **React.js:** A popular and advanced JavaScript library developed by Meta.

     *Its role in the project:* It relies on the concept of modular components and State Management, which makes it possible to build interactive, highly responsive user interfaces and to update data without having to reload the whole page.

   - **Vue.js:** A progressive framework characterized by flexibility and ease of integration.

     *Its role in the project:* It relies on a reactive data-binding system and provides a clean, smooth structure for developing complex user interfaces with less code and high efficiency.

3. **Styling and design framework: Tailwind CSS**

   A framework for styling web page layouts and designs that is based on a utility-first approach.

   *Its role in the project:* It makes it possible to design modern, responsive user interfaces with an "Old Money" look, or an elegant and professional one, directly, without the need to write complex traditional CSS files, which speeds up the development of the platform's interfaces and makes them fully consistent on all devices.

**Pros:**

1. **High dynamic interactivity:** Data and calculation results (such as the load and budget calculations) are updated instantly without reloading the whole page.
2. **Component reusability:** Repeated interface elements (such as cards, buttons, and dialog windows) are built once and used in the different sections of the platform.
3. **Design efficiency and responsiveness:** Tailwind CSS provides great flexibility in building modern interfaces that adapt to different screens quickly and easily.
4. **Advanced State Management:** User inputs are tracked accurately across the different stages of the platform (before and after the sale).

**Cons:**

1. **Learning curve:** Requires advanced knowledge of modern framework concepts and state management.
2. **Initial setup complexity:** Requires setting up build and development tools (Build Tools) such as Vite before programming can begin.

#### Second: The Traditional Classical Approach

**Technologies used:** HTML5, CSS3, Vanilla JavaScript.

**How it works:** Relying directly on building multiple independent pages using the basic tags of HTML5, styling them manually through CSS3, and running them with raw JavaScript (Vanilla JS).

1. **Web content structuring language: HTML5 (HyperText Markup Language 5)**

   The latest standard version of the hypertext markup language, and the structural foundation of any web page.

   *Its role in the project:* It is used to create the skeleton and organize the content of the platform's pages (such as forms, tables, input fields, buttons, and interface elements), and to provide the correct engineering semantics of the elements to ensure ease of browsing and browser compatibility.

2. **Styling language: CSS3 (Cascading Style Sheets 3)**

   The style language responsible for the visual appearance and aesthetic design of web pages.

   *Its role in the project:* It is used to format colors, fonts, spacing, and page layout, in addition to designing responsive interfaces that adapt smoothly to different screen sizes (computers, tablets, and smartphones) to ensure a comfortable and professional user experience.

3. **Pure JavaScript (Vanilla JS)**

   *What it is:* Using the original, core JavaScript language (Pure JS) without relying on heavy external frameworks or libraries (such as React or Vue).

   *Its role in the project:* It manages all of the interactive programming logic (such as event handling, updating interface elements instantly, performing simple engineering calculations, and validating user input), which gives the application extreme lightness in performance, fast loading, and direct, flexible control over the Document Object Model (DOM).

**Pros:**

1. **Simplicity and ease of implementation:** Requires no complex setup or large external libraries, and is excellent for rapid prototypes.
2. **Fast initial performance:** Simple pages load instantly because no large software bundles precede rendering.
3. **Ease of direct understanding:** Suitable for very simple projects that do not contain complex interactions.

**Cons:**

1. **Difficulty of scaling and maintenance:** As the platform grows and its pages increase, tracking and maintaining the code becomes laborious and disorganized.
2. **Code duplication:** The absence of a component system means rewriting the code of shared elements (such as menus and headers) in every page by hand.
3. **Limited interactivity:** Handling complex dynamic calculations and updating user interfaces requires writing long and complicated code compared with modern frameworks.

### Back-end Architecture

Within the framework of designing the back-end structure of our smart platform for managing solar energy systems, there is a need to handle complex computational operations, optimization algorithms, database management, and the running of artificial intelligence models. To meet this, one of the following two technical tracks can be adopted.

#### First: The Python Track (FastAPI / Flask)

**Technologies used:** Python, FastAPI, Flask.

**How it works:** This track relies on the Python language and its outstanding capabilities in data processing and mathematics. The FastAPI framework provides very high performance and support for asynchronous operations, while the Flask framework provides a lightweight, flexible structure (a micro-framework), which makes both ideal for supporting the engineering calculation engines, the multiple-choice knapsack (MCKP) algorithm, and the retrieval-augmented generation (RAG) architecture of the smart assistant.

1. **Programming language: Python**

   A high-level programming language characterized by tremendous power in data processing, performing complex mathematical operations, and supporting artificial intelligence and machine learning technologies.

   *Its role in the project:* It is the core programming backbone of the back end; it is used to implement advanced computational and engineering models (such as the MCKP algorithm, the solar irradiance equations, and battery models), in addition to running the components of the smart assistant and the data-driven system (RAG).

2. **High-performance framework: FastAPI**

   A modern and very fast framework dedicated to building application programming interfaces (APIs) with the Python language, built on standard specifications (OpenAPI).

   *Its role in the project:* It is used to build the main core of the platform's high-speed web services. It is characterized by its support for asynchronous programming, which makes it possible to process multiple user requests (such as load calculations and reverse auctions) with very high efficiency, while providing automatic, live documentation of the APIs.

3. **Lightweight, flexible framework: Flask**

   A micro-framework in Python, characterized by lightness, extreme flexibility, and the ability to fully control the application's structure.

   *Its role in the project:* It is used to develop auxiliary software modules or independent microservices within the platform (such as managing routing paths that link users, or handling specific requests that do not require the complexity of large frameworks), which gives the system high flexibility and ease of maintenance and development.

**Pros:**

1. **Full integration with artificial intelligence:** Easy integration of advanced Python libraries for natural language processing and machine learning needed to run the smart assistant and the weather forecasts.
2. **High performance and speed (FastAPI):** Provides exceptional request-processing speed with automatic documentation of the programming interfaces (OpenAPI/Swagger).
3. **Mathematical flexibility:** Completely suited to handling the complex engineering equations for solar panels and the financial optimization functions (ROI) and the MCKP.

**Cons:**

1. **Management of stores and traditional relations:** Building content-management and store systems (the supplier journey) requires writing additional code or relying on additional libraries compared with ready-made e-commerce frameworks.
2. **Infrastructure setup curve:** Requires careful tuning to manage databases and link with interfaces compared with comprehensive frameworks.

#### Second: The PHP Track (Laravel)

**Technologies used:** PHP, Laravel.

**How it works:** It relies on the PHP language and the best-known framework, Laravel, which is characterized by an integrated Model-View-Controller (MVC) architecture and provides a ready-made environment rich with many pre-built tools for managing relational databases, authentication, and commercial systems.

1. **Programming language: PHP (Hypertext Preprocessor)**

   A widespread scripting language dedicated to server-side work, designed specifically for developing the web and its dynamic applications.

   *Its role in the project:* It is used to process users' programmatic requests on the server, manage the connection to databases (such as MySQL), and provide the core programming logic for handling data and the operations that take place behind the scenes in the platform.

2. **Advanced framework: Laravel**

   A powerful, professional framework in PHP that relies on the well-known MVC (Model-View-Controller) architectural design pattern, and is considered the most efficient and secure standard for developing modern web applications.

   *Its role in the project:* It is used to engineer and organize the application's software structure professionally, and to provide ready-made, built-in packages for managing authentication and permissions (login and security), request routing, and database management, which ensures building a stable, highly secure platform that is easily scalable and maintainable.

**Pros:**

1. **Strength in managing databases and stores:** Ideal for the requirements of the "supplier journey" and the parts market, inventory management, and complex database relations, thanks to the Eloquent ORM system.
2. **Integrated ready-made environment (Batteries-Included):** Contains ready-made features for authentication, session management, software queues, and built-in security protection.
3. **Speed of developing commercial systems:** Greatly reduces the time needed to complete the parts concerning user registration, permission management, and store displays.

**Cons:**

1. **Weak direct integration with artificial intelligence:** Handling machine-learning algorithms and RAG models requires linking with external services or running auxiliary Python scripts, because PHP is not designed primarily for this purpose.
2. **Performance in intensive calculations:** Relatively less efficient than Python when dealing with huge mathematical operations and analyzing complex simulation data.

### Database Architecture

Within the framework of designing the data infrastructure for our smart platform, the platform requires storing and managing complex, interrelated data that includes user accounts, details of photovoltaic devices and components, store catalogs, part prices, and records of conversations with the smart assistant. To meet this, relational database management systems (RDBMS) are relied upon, and two basic options stand out:

#### First: The MySQL Track

**Technologies used:** MySQL.

**How it works:** An open-source relational database management system that relies on interrelated tables (Relational Tables) to manage data, and is characterized by broad integration with programming languages and commercial frameworks.

**Relational database management system: MySQL**

An open-source relational database management system, considered one of the most reliable and widespread systems for managing and storing data using Structured Query Language (SQL).

*Its role in the project:* It is the secure central repository of the platform's data. It is used to store and manage structured data with high efficiency, such as (user accounts and permissions, catalogs of solar components and parts such as panels, batteries, and inverters, local market prices, order details, and reverse-auction records), which ensures fast data querying, integrity, and the stability of the system as a whole.

**Pros:**

1. **Wide prevalence and support:** Availability of huge educational resources and substantial support from developer communities and web hosting providers.
2. **Speed in simple operations:** Excellent and very fast performance in simple and medium read operations and in fetching users' basic data.
3. **Ease of setup and integration:** Integrates smoothly with traditional content-management systems and e-commerce stores.

**Cons:**

1. **Limited handling of advanced data:** Less flexible than PostgreSQL when handling extremely complex data queries, or newer structured data types such as advanced JSON.
2. **Performance under analytical load:** May face some performance challenges when handling large mathematical and analytical transactions concurrently.

#### Second: The PostgreSQL Track

**Technologies used:** PostgreSQL.

**How it works:** An advanced object-relational database management system (ORDBMS), designed specifically to handle heavy workloads, complex queries, and structured and unstructured data with high efficiency.

**Advanced database management system: PostgreSQL**

An open-source Object-Relational Database Management System, known for its outstanding power, high reliability, and advanced support for complex operations and advanced data types (such as structured and unstructured data like JSON).

*Its role in the project:* It is used to manage and store complex, highly secure data inside the platform; it deals with high efficiency with advanced queries and with the records of optimization algorithms and auctions, which ensures data accuracy and integrity and the system's ability to scale and to support mathematical and analytical processing with exceptional efficiency.

**Pros:**

1. **Advanced support for data types:** Outstanding flexibility in storing and processing JSON data, which makes it ideal for storing vector embeddings for the smart search and retrieval (RAG) architecture.
2. **Reliability and scalability:** Supports very complex transactions while preserving the integrity and accuracy of data (ACID compliance) in engineering and financial systems.
3. **Power of analytical queries:** Very high efficiency in executing calculations and complex joins between tables related to panel, battery, and budget properties.

**Cons:**

1. **Learning curve:** Requires advanced knowledge of performance tuning and permission management compared with MySQL.
2. **Higher resource consumption:** Usually requires slightly higher server resources to handle its advanced features and powerful architecture.

### AI & Optimization Architecture

Our smart platform for managing solar energy systems relies on an advanced integration between mathematical optimization algorithms and artificial intelligence and natural language processing technologies, in order to provide smart, customized solutions for users and suppliers. The following is a detail of the technologies and algorithms used, how they work, the areas in which they are chosen, with the pros, cons, and approved references of each:

#### First: Mathematical Optimization Algorithms and the Multi-Choice Knapsack Problem (MCKP & NumPy/SciPy)

**Technologies used:** Python, NumPy, SciPy, Knapsack Algorithms.

**How it works:** Used to solve the problem of selecting the optimal combination of solar system components (panels, inverters, batteries) so that benefit and efficiency are maximized within the limits of the user's financial budget and the engineering constraints of voltage and current.

1. **Programming language: Python**

   The core and standard programming language for data science, artificial intelligence, and mathematical modeling.

   *Its role in the project:* It forms the computational environment that hosts all of the platform's complex mathematical algorithms, as it manages the execution of heavy software models and the processing of numerical data with high efficiency.

2. **Numerical computation library: NumPy**

   An advanced Python library dedicated to fast mathematical processing of large matrices and multi-dimensional numerical data (N-dimensional arrays).

   *Its role in the project:* It is used to carry out mathematical operations, solar irradiance calculations, and component-efficiency matrices at very high speed through parallel processing (vectorized operations), which noticeably reduces computational response time.

3. **Advanced engineering computation library: SciPy**

   A scientific library built on top of NumPy that provides advanced packages for solving differential equations, mathematical optimization, and operations-research applications.

   *Its role in the project:* It is used to apply precise mathematical optimization algorithms and to solve complex models that require finding the optimal solution under constraints (Constrained Optimization).

4. **Multi-Choice Knapsack Problem (MCKP) algorithms**

   An advanced combinatorial optimization problem in which items are divided into separate groups (for example: the panels category, the inverters category, the batteries category), where exactly one item must be chosen from each group in order to achieve the maximum value (or efficiency and reliability) without exceeding the specified financial budget ceiling.

   *Its role in the project:* It is the "smart economic brain" of the "Qabas" platform. It is applied to process the customer's budget, and it automatically filters and selects the optimal combination of solar parts and equipment that achieves the highest engineering efficiency at the best possible price within the budget available to the user.

**Areas of use:**

- Optimizing and generating automatic price quotes for the user based on their budget.
- Matching electrical loads with the available battery and panel capacities with the highest mathematical efficiency.

**Pros:**

1. Extreme accuracy in finding the optimal solution among thousands of commercial and engineering possibilities.
2. High processing speed thanks to reliance on specialized Python mathematical libraries (NumPy and SciPy).

**Cons:**

1. Mathematical complexity that requires careful formulation of the constraints and objective functions to avoid illogical solutions.

#### Second: Retrieval-Augmented Generation Architecture and Vector Databases (RAG & Vector Databases)

**Technologies used:** LangChain / LlamaIndex, ChromaDB / FAISS.

**How it works:** It relies on chunking the technical documents and catalogs of solar devices and representing them in a vector space (Vector Embeddings), and storing them in vector databases (Vector DB) such as ChromaDB or FAISS, in order to retrieve information accurately when the user asks the smart assistant.

1. **AI frameworks: LangChain / LlamaIndex**

   Advanced software frameworks in Python dedicated to developing applications powered by large language models (LLMs), facilitating the connection of models to external data and employing the Retrieval-Augmented Generation (RAG) technique.

   *Their role in the project:* They represent the "organized linguistic brain" of the platform's smart assistant; they are used to split the technical documents and catalogs into small text parts (Chunking), manage them, and direct users' queries to the smart models while accurately retrieving the correct engineering context, which prevents any software hallucination and ensures reliable answers based on scientific references and approved catalogs.

2. **Vector databases: ChromaDB / FAISS**

   Databases and libraries specialized in storing and managing "numerical vectors" (Vector Embeddings), designed specifically to perform fast semantic search by matching similarity between texts.

   *Their role in the project:* They are used to store the vector indexes for the catalogs and documents of panels, batteries, and solar systems; when the user asks a maintenance or technical question, these databases retrieve the most relevant texts in a fraction of a second, based on semantic meaning and not merely on keyword matching.

**Areas of use:**

- Running the technical smart assistant and answering inquiries about the maintenance and operation of the system.
- Fast semantic search inside the catalogs of companies and suppliers, without the need for traditional text search.

**Pros:**

1. Eliminating hallucination in artificial intelligence models by forcing the models to answer exclusively from documented sources.
2. Outstanding ability to handle huge quantities of technical manuals and unstructured text.

**Cons:**

1. Requires careful attention in tuning the chunking strategies to ensure that the technical context of the information is not lost.

#### Third: Local and Cloud Large Language Models (LLMs)

**Technologies used:** Ollama / Llama-3 / Gemini API.

**How it works:** Running advanced language models either locally through the Ollama tool with a model such as Llama-3, to guarantee privacy and offline operation, or in the cloud through the Gemini API, to benefit from superior analytical capabilities.

1. **Local runtime environment for AI models: Ollama**

   An open-source software tool used to run and host large language models locally on the platform's server, without the need for a constant internet connection.

   *Its role in the project:* It makes it possible to host and run the smart model in our project with complete safety and high efficiency on the system's own infrastructure, which ensures response speed, server independence, and preservation of the privacy of users' data and computations.

2. **Open-source language model: Llama-3**

   An advanced large language model (LLM) developed by Meta, characterized by outstanding capabilities in understanding the Arabic language, processing complex texts, and logical inference.

   *Its role in the project:* It is the "intellectual engine" of the platform's smart assistant; it reads the solar energy catalogs, formulates technical answers, and answers the questions of customers and technicians based on the context data retrieved through the RAG system.

3. **Interface for interacting with cloud AI models: Gemini API**

   An advanced application programming interface provided by Google for direct cloud access to high-precision, advanced artificial intelligence models.

   *Its role in the project:* It is used as a parallel or complementary cloud option in the platform to handle extremely complex inquiries, extract data from catalogs in varied formats, or provide fast, high-quality responses when the need calls for high cloud computing power.

**Areas of use:**

- Formulating recommendations and technical reports for users in a natural, simplified style.
- Analyzing user inputs and converting them into precise queries that search engines and the database understand.

**Pros:**

1. High flexibility in human interaction and generating customized answers in fluent Arabic.
2. The possibility of working in isolated local environments (Ollama) to ensure data security.

**Cons:**

1. Local models require strong hardware and computing resources (GPU), while cloud models depend on the availability of an internet connection and on ongoing cost.

### External Services & Development Tools

The software and development structure of the "Qabas" platform is completed by relying on a group of promising external services and integrated environment tools, which ensure the platform operates efficiently and facilitate development, testing, and version management. The following is a detailed presentation of these tools:

#### First: External Services & APIs

**Technologies used:** OpenWeatherMap API, jsPDF.

**How they work and are used:**

- **Weather API (OpenWeatherMap API):** Used to fetch solar irradiance, temperature, and cloud-cover data in real time and predictively, which allows the computational engine to estimate the actual productivity of the solar panels, forecast the hours of supply, and alert the user to manage their loads.
- **Report generation library (jsPDF):** Employed on the client side to generate technical and financial reports in PDF format containing the table of proposed components, the results of the load calculations, and the price quotes, to make them easy to print or save.

**Pros:**

1. High accuracy of weather data to support operational decisions, and instant report generation without straining the back-end server.

**Cons:**

1. The weather interface depends on an internet connection and on the usage limits available in the free tiers of external services.

#### Second: Development Environment & Version Control (IDE & Version Control)

**Technologies used:** Visual Studio Code, Git / GitHub.

**How they work and are used:**

- **Code editor (Visual Studio Code):** The primary integrated development environment (IDE) for building and developing the user interfaces and the software back ends, thanks to its advanced support for intelligent code completion and for extensions specific to the frameworks (React/FastAPI).
- **Version control system (Git / GitHub):** Used to manage and track software changes, document the stages of building the project, and facilitate collaborative development while ensuring that changes are not lost and that code conflicts do not occur.

**Pros:**

1. Extreme flexibility and speed in development, and a complete historical record of the stages of the project's completion, which strengthens the academic methodology of the research thesis.

**Cons:**

1. Managing software branches (Git Branches) requires discipline to prevent conflicts when merging new features.

#### Third: Testing & Containerization Tools

**Technologies used:** Postman, XAMPP / Docker.

**How they work and are used:**

- **API testing tool (Postman):** Used to test and simulate responses between the front end and the back end (API Endpoints), and to confirm the correctness of the data sent and received (such as the load inputs and the results of the MCKP algorithm) before they are finally linked to the interfaces.
- **Local runtime environments and containers (XAMPP / Docker):** Employed to manage databases and to package software services into isolated containers, which ensures the platform runs with the same efficiency across different work environments and servers without compatibility problems.

**Pros:**

1. Raising system reliability and discovering software errors early, and ease of deploying the application and reproducing the operating environment.

**Cons:**

1. Docker requires additional memory and processor resources to be allocated during local runtime.

## 2.10 Conclusion

This chapter laid down the solid scientific and engineering framework upon which "our project" rests. We reviewed in depth the basic physics of photovoltaic energy and the hierarchy of components, arriving at the mathematical equations that govern the design of stand-alone systems. Advanced algorithms were also grounded, such as the Multi-Choice Knapsack Problem (MCKP), the Retrieval-Augmented Generation (RAG) architecture, and the weather-forecasting mechanisms. This comprehensive theoretical study is not limited to the academic side; it represents the essential bridge that connects the physical and software concepts to the project's application interfaces. On the basis of this solid foundation, the research will move in the next chapter to present the engineering structure, the system design, and the details of practical implementation.

---

# Chapter Three

# Analytical and Applied Study

## Introduction

Having learned about the theoretical and mathematical aspects that ensure the accuracy of photovoltaic calculations, this chapter focuses on how to convert these concepts into a sound analytical and design model that serves the interactive user experience. In this chapter we will review the functional analysis of the main tracks (the customer journey and the supplier journey), clarifying the technical architecture that links the interactive visual interfaces to the computational engines, the databases, and the smart assistant.

In addition, this chapter will include a comparative analytical study of the platform against the available software and engineering systems, including systems specialized in solar energy analysis and design, as well as engineering design and simulation software, in order to identify the technical gaps and determine the project's competitive position. This comprehensive analytical study ensures the highest degrees of efficiency, security, and scalability of the system before starting the programming and actual integration phase.

## 3.1 Related Projects and Competitive Analysis

Competitive analysis is a fundamental pillar of reverse engineering and the evaluation of software systems. It is not limited to listing the superficial features of other platforms, but goes deeper into studying the algorithms, mathematical models, and software infrastructures that those platforms rely on to generate results. Therefore, we will adopt a methodology of Direct Algorithmic & Architectural Benchmarking for three leading, widely used global platforms:

1. **PVWatts platform:** as a global reference for the physical and climatic calculations of photovoltaic energy.
2. **OpenSolar platform:** as an engineering reference for 3D design and formal price quotes.
3. **EnergySage platform:** as a reference for the sales marketplace and competitive reverse auctions.

In the following items we review the details of the algorithms each platform uses, how they are applied, the architecture of their databases, and their direct technical gaps, in order to conclude by highlighting the added engineering value that is unique to our project:

### 3.1.1 PVWatts Calculator Platform (National Renewable Energy Laboratory – NREL)

The PVWatts tool is considered the most prominent global standard, developed by the National Renewable Energy Laboratory (NREL) in the United States of America. The tool is mainly intended to predict the amount of photovoltaic energy produced annually and monthly (kWh) for any solar system, based on the user's geographic location and archival solar-irradiance data.

**Models & Algorithms Used**

At its core, the platform relies on an engineering simulation engine built on the following empirical models:

1. **Tilted-plane irradiance calculation model:** The platform uses the advanced Perez model to calculate the irradiance falling on tilted panels, converting global horizontal irradiance (GHI) and direct normal irradiance (DNI) into tilted irradiance through the equation **[1]**:

$$E_{POA} = E_b \cdot \cos\theta + E_{d,iso} \cdot \left(\frac{1 + \cos\beta}{2}\right) + E_{d,circ} + E_g$$

   where θ is the sun's angle of incidence, β is the panel tilt angle, and E_g is the radiation reflected from the ground (Albedo).

2. **Cell temperature estimation model:** The platform calculates panel efficiency as affected by heat by estimating the actual cell temperature (T_c) depending on wind speed (W_s), ambient temperature (T_a), and the intensity of the incident irradiance **[1]**:

$$T_m = E_{POA} \cdot e^{(a + b \cdot W_a)} + T_a$$

$$T_e = T_m + \frac{E_{POA}}{E_0} \cdot \Delta T$$

   where a, b, and ΔT are empirical coefficients that depend on the structure and the mounting type of the solar panel.

3. **Inverter efficiency conversion model:** The platform applies a non-linear efficiency curve to calculate the resulting alternating-current power (P_ac) based on the incoming direct-current power (P_dc) and the inverter's nominal power (P_ac0) **[1]**:

$$P_{ac} = \left[\frac{P_{ac0}}{P_{dc0} - P_{s0}} - C_1 (P_{dc} - P_{dc0})\right](P_{dc} - P_{s0}) + C_1 (P_{dc} - P_{dc0})^2$$

**Implementation and Data Architecture**

The platform carries out these calculations by calling the application programming interfaces (NREL Developer REST APIs). These interfaces are connected to huge climate databases such as TMY3 (Typical Meteorological Year) and the neural climate-model databases (NSRDB).

**Weaknesses & Gaps**

1. **Lack of support for stand-alone systems (Off-Grid Gaps):** The platform assumes that the system is connected exclusively to the public grid (Grid-Tied). It has no algorithms for calculating night battery loads, DoD discharge, or days of autonomy, which makes it unsuitable for environments suffering from electricity grid outages.
2. **No interaction at the level of appliances and rooms:** It does not allow the user to enter the details of their household members or home appliances (such as air conditioners and refrigerators), but asks for the total system power in kilowatts (kW) directly, which the ordinary user does not know.
3. **Complete detachment from the local financial and market side:** It does not filter parts according to the user's available budget, nor does it provide a market for used parts or regional maintenance technicians.

![Figure 3.1: The PVWatts Calculator](images/fig_p41.png)

*Figure (3.1): Shows the form of a well-known electronic calculator called PVWatts Calculator.*

Figure (3.1) shows the main interface of the global PVWatts Calculator tool, an advanced electronic calculator developed by the National Renewable Energy Laboratory in the United States of America (NREL).

**Design Positives**

1. **Clear step-by-step flow:** The interface is divided by a top bar showing the steps (RESOURCE DATA ➔ SYSTEM INFO ➔ RESULTS), which lets the user know where they are in the journey of use.
2. **Vertical organization of fields:** Input fields are arranged vertically in an orderly way, which makes them easy to read by eye.
3. **Direct help icons (Info Tooltips):** The presence of an (i) icon next to each field gives the user a quick explanation when hovering over it, to learn what a word such as Tilt or Azimuth means.
4. **Restore Defaults button:** Providing an option to return to the default settings in case the user enters values incorrectly.

**What to Borrow for Your Project**

1. **Guidance and hint system (Help Icons):** Take advantage of the idea of placing explanatory icons next to complex technical terms (such as tilt angle or azimuth) to help the ordinary user who may not know their meaning.
2. **The sequential path idea:** Make the load calculator interfaces move smoothly through clear steps (place ➔ rooms and appliances ➔ budget ➔ results).
3. **Advanced Parameters option:** Dedicate a button at the bottom of the page that opens unique options for engineers or technicians while keeping it hidden from the ordinary user so as not to complicate the interface.

**Negatives and Gaps (to be avoided in your project)**

1. **Complex technical terms for the ordinary user:** The interface asks the user to enter the system size in kilowatts directly (DC System Size (kW)), the tilt angle (Tilt), and the azimuth angle (Azimuth), which the ordinary homeowner is completely unaware of. This is the major gap that your platform addresses by moving to the method of "entering rooms and appliances visually."
2. **Lack of simplicity and a modern interactive touch:** The design looks old and based on classical web interfaces (traditional grey-and-white forms), and it lacks visual vitality and modern instant interaction.
3. **Reliance on grid connection only (On-Grid):** The interface assumes that the system is connected exclusively to the grid, and there are no fields for battery capacity or nighttime days of autonomy (Off-Grid/Battery), which you have avoided and designed for in your project to suit the reality of electricity outages.

### 3.1.2 OpenSolar Platform

We consider OpenSolar one of the most advanced cloud platforms, aimed at companies and designers of solar energy systems. It aims to enable designers to create 3D layouts and plans (3D Design) for house roofs, calculate shading accurately, and generate commercial price quotes for customers.

**Models & Algorithms Used**

The platform relies on advanced computational algorithms in image processing and engineering design:

1. **Satellite image processing and terrain modeling algorithms:** They rely on analyzing digital elevation maps (DEM/DSM) to extract the area of roofs, their orientations (Azimuth), and their tilt angles with extreme geographic accuracy, by analyzing arrays of three-dimensional points (Point Clouds).
2. **Shadow ray-tracing algorithm:** A Vector Ray-Tracing algorithm is applied to calculate the shadows resulting from building obstructions (trees, walls of neighboring roofs, obstacles) over the course of 365 days **[1]**:

$$\vec{S}(t) = \begin{bmatrix} \cos(\alpha(t)) \sin(\theta(t)) \\ \cos(\alpha(t)) \cos(\theta(t)) \end{bmatrix}$$

   where α(t) is the sun's altitude and φ(t) is the sun's azimuth at time instant t.

3. **Financial calculation and cash-flow evaluation algorithms:** They calculate the net present value (NPV) and the return on investment (ROI) based on equations for inflation and changes in energy prices **[1]**:

$$NPV = \sum_{t=1}^{n} \frac{C_t}{(1 + r)^t} - C_0$$

**Implementation**

The platform is built using advanced web interfaces that execute 3D graphics directly in the browser through the WebGL protocol and Three.js, with a cloud back-end processor (Distributed Cloud Processing) for embedding PDF documents and pulling geographic data from Google Solar API services.

**Weaknesses & Gaps**

1. **Extreme complexity for non-specialists:** The platform is designed specifically for commercial engineers and sales professionals, and requires a deep understanding of maps and roof engineering, which makes it extremely complex for the ordinary user who simply wants to calculate the energy for their home.
2. **No consideration of rationing conditions and appliance consumption:** It does not calculate the dynamic loads of appliances inside rooms, and does not deal with stand-alone systems that rely on battery storage to confront grid outages.
3. **Absence of smart follow-up after the sale:** The platform's tasks end once the contract is signed and the panels are installed, and it offers no weather-linked forecasting systems or preventive maintenance for the batteries.

Figure (3.2) shows the interface of the well-known OpenSolar Platform design platform.

![Figure 3.2: The OpenSolar Platform interface](images/fig_p44.png)

*Figure (3.2): The interface of the OpenSolar Platform design platform, one of the most prominent global platforms for designing and engineering solar energy systems.*

**Design Positives**

1. **3D visual representation:** Merging satellite images or geographic maps with 3D drawings of the house lets the user see a realistic view of where the panels will be installed on the roof.
2. **Clean organization of the side control panels (Clean UI Sidebar):** Use of floating side menus (Floating Panels) that display the technical specifications, the number of panels, and their types (LONGi - 415W) in a neat and readable way.
3. **Instant, interactive updating:** Displaying system statistics directly (such as generation efficiency, the number of arrays Array 1, Array 2, and the shading status) simultaneously with editing.
4. **Integration of a smart assistant or interactive support:** The presence of mini chat windows or a digital assistant (Ada) to help the user during the design steps.

**What to Borrow for Your Project**

1. **The idea of displaying arrays and groups:** Benefit from the way panels on the roofs are divided into sub-groups (North, South, East, West) to specify the tilt directions precisely in the control interface.
2. **Live indicators dashboard (Dashboard Metrics):** Display a quick summary to the user in the management interface showing the daily savings and the battery reserve hours.
3. **AI chatbot integration:** Benefit from the idea of embedding a floating smart assistant inside the interface to give the user immediate guidance while choosing components.

**Gaps & Weaknesses to Avoid**

1. **High complexity for non-specialists:** These interfaces are designed specifically for commercial engineers and sales professionals, and require a deep understanding of maps and roof engineering, which makes them extremely complex and hard for the ordinary user who simply wants to calculate the energy for their home.
2. **Absence of internal load and appliance management:** The focus is exclusively on drawing the roofs and installing the panels from the outside, completely neglecting the entry of details of rooms and internal household appliances (such as air conditioners and refrigerators) upon which the idea of your interactive project is built.

3. **High cost and performance requirements:** Reliance on satellite maps and 3D image processing requires a strong internet connection and huge computing resources (WebGL / Cloud Processing), which may be heavy compared with simplified local software solutions.

### 3.1.3 EnergySage Marketplace Platform

EnergySage is the largest American online marketplace linking consumers who wish to install solar energy to a wide network of companies and suppliers through a competitive price-quote submission system similar to reverse auctions (Reverse Auctions).

**Models & Algorithms Used**

1. **Marketplace algorithms (aggregation and demand matching):** They analyze the user's historical consumption based on the average value of previous bills (Monthly Utility Bill) to estimate the power in kilowatts through linear regression algorithms **[1]**:

$$P_{est} = \beta_0 + \beta_1 \cdot (\text{Monthly dollar cost}) + \varepsilon$$

2. **Reverse Auction & Ranking Engine:** The algorithm filters the offers submitted by companies based on a fitness function (Fitness Score) that combines the price per watt (Cost/Watt), the installer rating (Installer Rating), and the warranty period offered (Warranty Period) **[2]**:

$$Score = \omega_1 \cdot \left(\frac{1}{\frac{Cost}{Watt}}\right) + \omega_2 \cdot Rating + \omega_3 \cdot Warranty$$

**Implementation**

It relies on an integrated commercial software structure (E-commerce Marketplace Backend) based on Microservices and relational databases for managing company contracts and customer ratings.

**Weaknesses & Gaps**

1. **Reliance on total bills only:** It relies entirely on the consumer's previous financial bill amount, without an accurate engineering analysis of the photovoltaic loads or of the actual number of rooms and appliances.
2. **Exclusive focus on new equipment and large companies:** It does not support the used-parts market or independent local technicians, which raises the cost for low-income users or those who need partial emergency solutions.
3. **Absence of an interactive accounting and engineering side:** It provides no interactive tool for visual simulation or for load management after installation and implementation.
4. **Digital and visual clutter:** Displaying a large number of columns full of numbers and fine details may cause distraction and visual fatigue for the ordinary user who is looking for simplicity.
5. **Purely commercial focus and neglect of the engineering side:** These tables are dedicated to displaying "ready-made commercial price quotes" without showing the user how these power ratings were calculated based on the actual appliances of the household rooms.
6. **Unsuitability for markets with different infrastructures:** Such platforms are designed for markets fully connected to the public grid, and they lack handling of power-outage calculations and backup batteries for stand-alone (Off-Grid) systems.

**Design Positives**

1. **Multi-vendor side-by-side comparison matrix (Multi-Vendor Side-by-Side Matrix):** The table lets the user see and compare more than one option (6 companies at the same time) based on uniform rows that show the differences precisely.
2. **Hierarchical organization of data:** Dividing the criteria, starting from ratings and warranties (Ratings & Labor Warranty) and arriving at economic costs and payback periods (Net Investment & Payback Period).
3. **Clarity of the consumer's critical indicators:** Highlighting essential figures that make decision-making easier, such as Price per Watt and the percentage of electricity need covered (Electricity Need Met).
4. **Clear workflows (Action CTAs):** Providing interactive buttons under each option, such as Select Installer or View Full Quote, to move directly to the next step.

**What to Borrow for Your Project**

1. **Supplier and technician matching table:** Take advantage of this idea to connect the customer, after the calculation simulation is finished, to a list of local technicians and stores with their ratings and prices in an organized way.
2. **Highlighting long-term financial indicators:** Display the capital payback period (Payback Period) and the monthly cost of the options (Loan Option) within the outputs of the calculation engine to help the user gauge the feasibility of the investment.
3. **Warranty transparency:** Add a clear field showing the years of warranty for the components and the technicians in order to strengthen trust within the platform.

Figure (3-3) shows the main interface of the EnergySage Marketplace design platform.

![Figure 3-3: The EnergySage Marketplace interface](images/fig_p48.png)

*Figure (3.3): The main interface of the global EnergySage Marketplace platform, one of the most famous commercial platforms dedicated to comparing price quotes from companies and suppliers of solar energy systems.*

**Comprehensive Comparison Table and Algorithm Matrix (Feature & Algorithm Matrix)**

The following table shows the deep technical comparison between the global platforms studied and our project:

**Table (1.3): A comparison between different solar energy platforms and our project**

| Comparison Aspect | PVWatts Platform | OpenSolar Platform | EnergySage Platform | Our Project |
|---|---|---|---|---|
| **Core basis** | Physical models from NREL | 3D drawings and cloud maps | Commercial marketplace and price quotes | Interactive graphical interface + financial optimization |
| **Algorithm used** | Sandia Cell & Inverter Models | Ray-Casting & DSM Shading | Reverse Auction & Ranking Score | MCKP Knapsack + RAG |
| **Visual interaction for loads and rooms** | ❌ (relies on direct kW input) | ❌ (roof layout design only) | ❌ (relies on the bill amount only) | ✅ (interactive through rooms and appliances) |
| **Financial budget optimization** | ❌ | ❌ | ❌ | ✅ (Multi-Choice Knapsack Algorithm, MCKP) |
| **Stand-alone (Off-Grid) system support** | ❌ (grid-connected only) | ⚠️ (limited to large companies) | ❌ | ✅ (precise equations for batteries and conversion) |
| **Smart assistant (RAG)** | ❌ | ❌ | ❌ | ✅ (semantic retrieval from catalogs) |
| **Adaptive post-sale weather forecasting** | ❌ | ❌ | ❌ | ✅ (linked with the OpenWeather API) |
| **Local market and used-parts support** | ❌ | ❌ | ❌ | ✅ (comprehensive linking of suppliers and technicians) |

## 3.2 Strengths and Gaps Addressed by Our Project

Based on the study of the major technical gaps in the previous global platforms, the analysis shows that those platforms were designed for electrically stable environments and completely lack the requirements of the local and operational markets available to us. Our project has been designed to close these gaps through the following innovations:

1. **Shifting from a "select the parts, then the price" model to a "budget-constrained first" model:** While global platforms force the user to choose parts or specify the power ratings at random, the Multi-Choice Knapsack Algorithm (MCKP) in our project allows the user to enter their budget and the maximum number of panels so that the system mathematically extracts the optimal combination.
2. **Bridging the gap between the pre-sale and post-sale phases:** Merging the purchase simulation with preventive battery follow-up through live weather data.
3. **Technical and economic localization:** Supporting the used-parts market and providing a network of certified local technicians to manage the installation and periodic maintenance work that global cloud platforms completely neglect.

## 3.3 Comparison with Graphical Applications

To determine with extreme precision the technical and architectural position that our platform occupies on the map of engineering software, one must understand the design philosophy, the level of abstraction, and the calculation engines of both AutoCAD and Proteus, and how our platform intersects with them or differs from them radically:

### AutoCAD (2D and 3D architectural and engineering design)

**Philosophy of work and interface:** AutoCAD relies on a rigid engineering drawing environment (CAD Drafting) that deals with elements as lines, vectors, geographic coordinates, and layers (Layers). It is a software-"silent" drawing tool; that is, it represents the purely physical side of blocks without understanding their functional meanings.

**Level of engineering abstraction:** The lowest visual-engineering level; it deals with wall dimensions, floor plans (Floor Plans), and the geographic distribution of panels on roofs.

**Calculation engine:** Purely mechanical/architectural (calculating areas, bending moments, and physical cable lengths), and it contains no internal engine for calculating photovoltaic power ratings, the behavior of solar cells, or load integration.

**Point of intersection with our project:** We intersect with AutoCAD in the idea of providing a visual space for planning the facility (specifying the rooms and spaces of the house), but we go beyond it entirely by converting these drawings into a smart, interactive calculation engine that computes the instantaneous power and automatically suggests the batteries, panels, and inverter, without the need for complex external spreadsheets.

Figure (3-4) shows the well-known operating interface of the AutoCAD application.

![Figure 3-4: The AutoCAD interface](images/fig_p51.png)

*Figure (3-4): The operating interface of the AutoCAD application (the Autodesk student version), one of the most famous global engineering programs used in 2D architectural and electrical engineering drawing and design.*

**Design Positives**

1. **Extreme engineering precision (Precision Vector Drafting):** It relies on vector drawing with absolute accuracy and extremely precise geographic and engineering coordinates, which prevents any variation in measurements.
2. **Professional layer system (Layer Properties):** The possibility of separating the drawing elements into multiple layers (Layers), such as separating walls from doors, installations, and dimensions, for easy editing, hiding, and showing.
3. **Comprehensive and organized toolbar (Ribbon):** Gathering the drawing (Draw) and modification (Modify) tools in one clear top interface, immediately available to the designer.

**What to Borrow for Your Project**

1. **Benefit from the concept of floor plans (Floor Plans):** Employing the idea of dividing the house into rooms and architectural spaces, which was adopted in the "interactive load calculator" interface of your project in order to represent the rooms of the house visually instead of entering numbers at random.
2. **Reliance on precise engineering measurements:** Benefit from the accuracy of dimensions and areas when calculating the area available on building roofs in order to determine the number of panels that can be installed.

**Gaps & Weaknesses to Avoid**

1. **Software rigidity and absence of artificial intelligence:** AutoCAD is a "software-silent drawing tool"; it contains no internal engine for calculating photovoltaic power ratings, does not analyze electrical loads, and does not suggest batteries or inverters automatically based on the user's budget.
2. **Extreme complexity for non-specialists:** The program is directed exclusively at architects, structural engineers, and professional draftsmen, and requires very advanced skills, which makes it complex and entirely unsuitable for the ordinary user who wants to calculate an energy system for their home simply and quickly.
3. **Complete detachment from the financial and economic side:** The program provides no features for calculating financial savings (ROI), evaluating a constrained budget, or linking the user to local stores, suppliers, and maintenance technicians.

### Proteus (electronic circuit and microcontroller simulation: SPICE Simulation)

**Philosophy of work and interface:** Proteus relies on a visual interface based on the principle of dragging and dropping hardware elements (Visual Drag-and-Drop / Component Placement), such as resistors, transistors, logic gates, and microcontrollers, on a workspace (Workspace) in order to connect them and test the circuit's instantaneous behavior.

**Level of engineering abstraction:** A very precise hardware level, where the engine deals with instantaneous voltages, transient currents, and the connection of pins (Pins) of fine electronic parts.

**Calculation engine:** An instantaneous differential physics engine (SPICE Simulation Engine) for calculating fast analog and digital signals.

**Point of intersection with our project:** We share with Proteus the philosophy of an interactive visual interface and the spirit of drag-and-drop (or clicking to add elements), which breaks the routine of tedious text questionnaires and gives the user an enjoyable, smooth visual experience.

**The radical difference:** We differ from Proteus in the level of abstraction and the functional goal; while Proteus is concerned with small voltages and micro-currents at the level of fine electronic components for computer and electronics engineers, "our project" is concerned with the level of overall photovoltaic systems engineering, where household appliances (air conditioners, refrigerators, lighting) are translated into integrated energy and economic engineering calculations directed at the ordinary user and technicians.

Figure (3-5) shows the main interface of the Proteus application.

![Figure 3-5: The Proteus interface](images/fig_p53.png)

*Figure (3-5): The main interface of the Proteus ISIS Professional application, one of the most famous engineering programs specialized in simulating electronic and electrical circuits and in printed circuit board (PCB) design.*

**Design Positives**

1. **Interactive and clean visual work environment (Workspace):** A wide design area supported by a dot grid to organize and arrange the elements with high precision on the board.
2. **Quick element management area (DEVICES Box):** A dedicated side list for searching for elements and adding them flexibly and easily to the workspace.
3. **Instant run controls (Simulation Controls):** A bottom bar containing Play, Pause, and Stop buttons that allow testing the circuit's behavior instantly.

**What to Borrow for Your Project**

1. **The philosophy of visual interaction and drag-and-drop:** Benefit from the spirit and simplicity of the Proteus interface in making the user deal with devices and rooms visually (by clicking or dragging), which breaks the routine of tedious text questionnaires and gives the user an enjoyable experience.
2. **Direct visual updating:** Benefit from the idea of the interface's immediate response when any element is modified, so that changes in the system's power rating appear instantly.

**Weaknesses to Avoid**

1. **Very low level of abstraction (Hardware-Level):** The program is designed for electronics and computer engineers and deals with small voltages, transient currents, and fine connection pins (Pins), a hardware level that is extremely complex and does not suit the ordinary homeowner who is looking to simplify their energy calculations.
2. **Absence of the economic dimension and systems management:** The program has no ability to calculate the financial budget, the cost of panels, economic feasibility studies, or to manage post-sale services and artificial intelligence, because it is confined exclusively to electronic circuits and microcontrollers.

**Table (2.3): A comparison between the design platforms and our project**

| Comparison Aspect | Our Platform | Proteus (electronic circuit simulation) | AutoCAD (architectural and engineering design) |
|---|---|---|---|
| **Primary domain** | Designing and calculating solar energy systems, and managing the budget before and after the sale. | Simulating electronic circuits, testing microcontrollers and SPICE. | Engineering drawing, architectural design, and execution drawings (2D / 3D). |
| **Graphical interface style (GUI)** | An interactive visual space built on the levels of the house (rooms ──> appliances, with a live results dashboard). | An electronic workspace based on dragging and dropping hardware elements (resistors, transistors, wires). | An engineering drawing space based on lines, coordinates, and precise dimensions (CAD Drafting). |
| **Level of engineering abstraction** | A high-level, user-oriented functional level (High-level Functional): translates the shape of rooms and appliances into engineering and energy figures. | A precise hardware level (Hardware-level): deals with volts, amperes, and the connection pins (Pins) of parts. | The lowest visual level (Low-level Layout): deals with lines, layers (Layers), and purely geographic dimensions. |
| **Calculation engine (Engine)** | An aggregate sizing and optimization calculation engine (Sizing & Optimization Engine): calculates panels, batteries, and the cost of Knapsack. | An instantaneous differential physics engine (SPICE Simulation Engine) for calculating fast signals. | Purely mechanical/architectural engineering (no built-in solar power calculation inside it). |
| **Target audience** | The ordinary user, homeowners, technicians, and regional solar energy installation companies. | Electronics engineers, printed circuit board (PCB) designers, and embedded-systems developers. | Architects, structural engineers, and draftsmen. |
| **Final outputs** | An integrated engineering report, a component recommendation according to the budget, and later monitoring of battery energy and weather. | Hex simulation files, circuit error reports, and printed circuit board (PCB) designs. | Execution drawings in DWG or PDF format (floor plans, elevations, reinforcement). |

## 3.4 Our Platform

Based on the deep analytical study and the comprehensive comparison carried out between our proposed platform and the most recent specialized global platforms (PVWatts, OpenSolar, EnergySage) and traditional engineering software such as AutoCAD and Proteus, it becomes clear that the existing systems suffer from a clear gap, represented either in the complete separation between visual engineering design and the financial and market side, as in PVWatts and AutoCAD, or in being limited to purely commercial offers without providing precise computational and engineering algorithms for modeling panels and batteries, as in EnergySage, or in complex microscopic specialization in electronic circuits not directed at the end user, as in Proteus.

In contrast, our platform distinguished itself by going beyond these limitations and providing an integrated engineering and economic structure intelligently directed at both the ordinary user and technicians, as the platform excels and stands alone with the following characteristics:

**Flexible interactive modeling directed at the user:** Unlike platforms that require complex numerical inputs or specialized engineering drawings, our platform provides a visual interactive interface built on the levels of the house (rooms and appliances), which automatically translates real consumption into clear and precise engineering and energy figures.

**Advanced financial and mathematical optimization engine (MCKP):** The platform stands alone in integrating the Multi-Choice Knapsack Problem (MCKP) algorithm, supported by Python mathematical libraries, to carry out an automatic filtering and selection of parts (panels, inverters, and battery banks) based on the financial budget available to the user, which is completely lacking in classical engineering software and global platforms that separate the financial side from the technical design.

**Artificial intelligence architecture and the smart assistant (RAG):** The platform excels by relying on the Retrieval-Augmented Generation (RAG) technique, supported by vector databases and linking with technical catalogs, which allows the smart assistant to answer maintenance and operation inquiries immediately and safely, without any software hallucination.

**Supporting the system life cycle (before and after the sale):** Our platform is not limited to the initial design phase, but extends to include adaptive post-sale weather forecasting through the OpenWeatherMap API, and linking the user with local markets, suppliers, and regional maintenance technicians, in addition to fully supporting both stand-alone (Off-Grid) and grid-connected systems.

Thus, our platform succeeds in merging the simplicity of interactive interfaces inspired by the philosophy of modern systems with engineering accuracy based on approved scientific references (Duffie & Beckman and others), forming an integrated national and regional solution that bridges the gap between academia and actual market applications.

## 3.5 System Analysis and Design Diagrams

Engineering modeling using the Unified Modeling Language (UML) is the fundamental pillar of software engineering and development. The strategic importance of preparing these diagrams in graduation projects lies in several main aspects:

- **Academic and structural documentation:** Converting the design ideas and the complex functions of the platform into standard visual diagrams that are clear and understandable to the members of the examination committee and the supervisors.
- **Precise scope definition (Scope Definition):** Preventing the scattering of requirements and clarifying the dividing lines precisely between what the platform provides in software and the external factors.
- **Implementation roadmap:** Providing an integrated engineering design that facilitates writing the code, distributing tasks, and discovering and correcting errors in the early stages before the actual code is written.

### 3.5.1 The Concept of the Use Case Diagram

The use case diagram is one of the most important behavioral diagrams in the UML language. It is used to answer clearly the fundamental question: "What does the platform offer its users?", without delving into the internal technical details or the mechanism of writing the code responsible for execution.

![Figure 3-6: The Use Case diagram of the project](images/fig_p58.png)

*Figure (3-6): The Use Case diagram of the project.*

The accompanying structural diagram (3-6) represents the functional structural design of our platform, showing the system boundary (System Boundary) and the actors (Actors) that interact with it, in addition to the software and engineering services and functions that the platform provides to each party.

**1. Actors in the system:**

The diagram contains four main parties (three human parties and one external technical system):

- **The Customer (end user):** The main beneficiary of the platform; plans loads in the visual studio, performs optimization and component-filtering operations, forecasts production, browses the store and buys parts, tracks orders in their own dashboard, queries the smart assistant, and requests installation and maintenance services.
- **The Supplier:** The actor responsible for managing the catalogs and store products and providing solar parts and equipment.
- **The Installation Technician:** The field actor who receives and accepts installation and maintenance services in order to carry them out on site.
- **OpenWeatherMap system (external system):** An external application programming interface to which the platform connects to fetch live weather data in order to support irradiance and production calculations and to forecast the weather accurately.

**2. Use cases and core functions:**

The services within the platform's boundaries are distributed according to the following structural sequence:

- **Load planning in the visual studio:** Allows the customer to determine and build their daily consumption of electrical energy and the distribution of loads.
- **Irradiance and production calculation:** An internal engineering computational process that calculates solar irradiance and the expected production, relying on data from the external system (OpenWeatherMap).
- **Design optimization according to filter factors:** The economic and mathematical algorithm that chooses the optimal combination of parts with the highest efficiency and the lowest cost based on the customer's criteria and filters.

- **Export the engineering file as PDF:** Generating a comprehensive, detailed technical and financial report for the customer that shows the design results and the economic feasibility.
- **Production forecast according to weather:** Estimating energy generation based on the live weather conditions coming from the external system.
- **Browse the store and buy parts:** Browsing the catalogs and choosing the equipment required for purchase.
- **Store product management:** Specific to the supplier, for managing and updating the store's products.
- **Order tracking and the customer dashboard:** Tracking the status of the customer's orders and projects.
- **Querying the RAG smart assistant:** A smart conversation supported by retrieval-augmented technology to answer technical and maintenance inquiries based on approved references and catalogs.
- **Request an installation and maintenance service:** Sending field requests for installation and maintenance by the customer.
- **Accept an installation and maintenance service:** Allows the installation technician to receive and accept the available maintenance and installation requests.

**3. Special relationships between use cases:**

- **Inclusion relationship (<<include>>):** Links the "design optimization according to filter factors" process with the "irradiance and production calculation" use case, since the optimization algorithm necessarily invokes the results of the irradiance and production calculations in order to complete the integrated engineering design process.
- **Extension relationship (<<extend>>):** Appears in linking "export the engineering file as PDF" with the "design optimization according to filter factors" process, where generating the report is considered an optional additional behavior carried out at the customer's wish after the optimization and design process ends.

### 3.5.2 The Concept of the Class Diagram

The Class Diagram is one of the most important structural diagrams (Structural Diagrams) in the UML language, and it is used to answer clearly the fundamental question: "What entities and data and software structures does the system consist of, and how are they related to one another from an engineering standpoint?", in order to form an integrated structural diagram that represents the direct engineering basis for building the databases and designing the software code.

**Figure (3-7-A): The Class Diagram of the project**

![Figure 3-7-A: The Class Diagram of the project (part A)](images/fig_p61.png)

**Figure (3-7-B): The Class Diagram of the project**

![Figure 3-7-B: The Class Diagram of the project (part B)](images/fig_p62.png)

The accompanying figure (3-7) represents the comprehensive class diagram (Class Diagram), which includes the software structure for administration, orders, and the smart assistant, and the advanced engineering and algorithmic side for the calculations of solar energy and components.

**First: The administrative and operational part of the platform**

This section covers the software structure for users, permissions, purchase operations, smart correspondence, and catalog management:

**Base class (Abstract Class): User**

- *Properties:* ID, name, email, encrypted password.
- *Operations:* login(), logout().
- *Inheritance:* Two main classes inherit from it through a specialization relationship:
  - **Installation Technician:** Contains (region, specialization) with the operation (acceptRequest()).
  - **Customer:** Contains (location, address) and has direct associations with purchase operations and services.
  - **Supplier:** Adds its own properties (company name, rating) and its own operation (addProduct()).

**Order and service relationships:**

- **Purchase Order and Order Item:** The customer is linked by a "places" relationship to the purchase order (which contains the date, status, and total), which in turn includes multiple elements through the order item class (quantity, unit price).
- **Service Request:** Allows the customer to submit installation and maintenance requests, which are carried out by technicians and have their status updated (updateStatus()).

**The smart assistant (RAG) and chat sessions:**

- **Chat Session:** Linked to the customer ("starts"), and contains (ID, start time, askQuestion()).
- **Chat Message:** Linked to the chat session by a composition relationship ("contains") in order to store the details of the dialogue (role, content, time).
- **Catalog Document:** Linked to the semantic data retrieval mechanism ("retrieved from") to support the smart assistant's answers based on catalogs and technical references.

**Supplier and components:**

- **Supplier:** Contains (company name, rating) and the operation (addProduct()), and is linked by an offering relationship to the base component class.

**Second: The engineering and mathematical part of the platform**

This section covers the computational, algorithmic, and engineering-design side of solar energy systems:

**Solar energy project and loads:**

- The customer owns solar energy projects (Solar Project: ID, name, budget, creation date).
- The project branches out to produce:
  - **Room:** To organize the distribution of appliances (Electrical Appliance: power in watts, daily energy calculation).
  - **Load Curve:** (daily consumption in kWh, peak power in W, hourly curve).
  - **System Design:** (total cost, expected daily production, reliability degree), which issues the engineering report in PDF format.

**Intelligence and mathematical optimization engines:**

- **MCKP Optimization Engine:** Applies the multiple-choice knapsack problem (solving the problem (budget, load)) to choose the optimal combination of components within the budget.
- **Perez Engineering Engine:** Connects with the weather forecast (weather forecasts: global horizontal irradiance GHI, direct DNI, temperature, and wind speed) to calculate tilted irradiance, cell temperature, and inverter efficiency.

**Hierarchy of Components:**

- **Abstract class (Component):** Contains the shared properties (ID, brand, price, condition, years of warranty).
- **Specialized inheritance:** Three main classes branch out from it:
  - **Solar Panel:** (power in watts, efficiency).
  - **Battery:** (voltage, capacity in Ah).
  - **Inverter:** (nominal power, efficiency).

This interconnected structural design ensures the integration of the software side for managing users and orders with the advanced engineering algorithms (MCKP and Perez) to present our project with high efficiency and according to the required academic standards.

### 3.5.3 Entity-Relationship Diagram (ERD)

The Entity-Relationship Diagram (ERD) is one of the most important structural diagrams in database design, and it is used to answer clearly the fundamental question: "What are the basic tables and data that the system consists of, and how are they logically related to one another?", in order to form an integrated data model that represents the direct basis for creating the tables, setting the keys and relationships, and executing programmatic queries in the database.

![Figure: Entity-Relationship Diagram (ERD) of the project](images/fig_p65.png)

*The Entity-Relationship Diagram (ERD) of the project. (The labels inside the original diagram are in Arabic; their English equivalents are listed in the entity descriptions below.)*

**1. User, permission, and inheritance entities**

- **User (ID):** The base entity that includes the shared data (name, email, encrypted password).
- **Customer:** Inherits from User and adds properties (location, address).
- **Supplier:** Inherits from User and includes (company name, rating) for displaying products and managing catalogs.
- **Installation Technician:** Inherits from User and includes (region, specialization) for carrying out installation and maintenance requests.

**2. Solar project, load, and design entities**

- **Solar Project:** Linked to the Customer by an "owns" relationship and contains (name, budget, creation date).
- **Room:** Belongs to the project to divide the loads, and the Electrical Appliance is linked to it by an "in" relationship to specify the power in watts and the daytime and nighttime hours.
- **Load Curve:** Linked to the project by a "has" relationship to store the daily consumption (kWh), the peak power (W), and the hourly curve.
- **System Design:** Results from the project and includes (total cost, expected daily production, reliability degree), and is linked to the Engineering Report by an "issues" relationship to provide a PDF link.
- **Weather Forecasts:** An independent entity that documents weather and irradiance data (date, DNI, GHI, ambient temperature, wind speed) to support the engineering calculations.

**3. Solar component entities and their hierarchy**

- **Component:** The base entity for equipment that is offered by the Supplier and contains (brand, price, condition, years of warranty).
- **Specialized sub-entities:** They branch out from the Component to represent the properties of each category:
  - **Solar Panel:** Power in watts, efficiency.
  - **Battery:** Voltage, capacity (Ah).
  - **Inverter:** Nominal power, efficiency.
- **Design Components:** A junction (intermediate) table linking the System Design and the Component by an "includes" relationship, in order to specify the parts selected within each design.

**4. Store, order, and service entities**

- **Purchase Order:** Placed by the Customer and contains (date, status, total).
- **Order Item:** Links the purchase order to the components through an "includes / refers to" relationship, specifying (quantity, unit price).
- **Service Request:** Placed by the Customer and carried out by the Installation Technician through a "places / carries out" relationship, and includes (type, status, execution date).

**5. Smart assistant (RAG) and catalog entities**

- **Chat Session:** Started by the Customer and includes (start time).
- **Chat Message:** Linked to the session by a "contains" relationship to store the dialogue (role, content, time).
- **Catalog Document:** Represents the technical references and catalogs (title, supplier, embedded vector) on which the semantic retrieval in the system relies.

### 3.5.4 Flowchart

The Flowchart is one of the most important procedural diagrams in describing algorithms and the flow of operations, and it is used to answer clearly the fundamental question: "What is the logical sequence of the steps, decisions, and conditions that the process passes through from beginning to end?", in order to form a precise execution path that represents the direct basis for writing the code, verifying the logic of the algorithms (such as the MCKP algorithm, the Perez model, and the RAG path in the Qabas platform), and tracing the software states clearly.

![Figure: Flowchart of the project](images/fig_p68.png)

*The flowchart of the project, showing the path from planning loads to installation and follow-up.*

**1. Project initialization and load planning phase**

- **Start and initialization:** The process begins with the customer entering the platform, then creating a new solar energy project and specifying the financial budget allocated to it.
- **Visual planning studio:** The customer adds rooms and distributes the electrical appliances inside them, specifying each appliance's power rating and operating hours.
- **Load calculation:** The system processes these inputs to generate the electrical load curve and calculate the total daily consumption.

**2. Physical modeling and mathematical optimization phase**

- **Fetching weather data (external input):** The platform calls the live weather forecasts from the OpenWeatherMap interface to obtain the values of global horizontal irradiance (GHI), direct normal irradiance (DNI), temperature, and wind speed.
- **Engineering engine (Perez):** Calculates the solar irradiance falling on the tilted surface, the cell temperature, and the operating efficiency of the inverter based on the climatic conditions.
- **Optimization algorithm (MCKP):** The algorithm searches for the optimal combination of solar panels, inverters, and batteries that covers the required load within the limits of the specified budget.
- **Budget-check condition (Was a solution found within the budget?):**
  - If **no**: The system directs the customer back to the step of adjusting the budget or reducing the loads and recalculating.
  - If **yes**: The system moves on to creating the system design, including the total cost, the expected daily production, and the reliability degree.

**3. Engineering documentation (reports) phase**

- **Export condition (Does the customer want to export the report?):**
  - If **yes**: The system exports the integrated engineering report in PDF format and then continues the path.
  - If **no**: The system skips the export step and moves directly to the store phase.

**4. Online store and compatibility-check phase**

- **Browsing the store:** The customer browses the available parts, with automatic filtering enabled according to compatibility with the designed system.
- **Compatibility condition (Are the parts compatible with the system?):**
  - If **no**: An incompatibility alert appears and the customer returns to choose compatible parts.
  - If **yes**: The system creates the purchase order and its detailed items.

**5. Installation, maintenance, and continuous follow-up phase**

- **Field-service condition (Are installation and maintenance required?):**
  - If **yes**: An installation and maintenance service request is created, so that the installation technician accepts the request, carries it out, and updates its status, then moves on to the follow-up dashboard.
  - If **no**: The customer moves directly to their own dashboard.
- **Customer dashboard and end:** The customer dashboard allows following the status of orders, monitoring production forecasts based on the weather, and interacting with the smart assistant (RAG) before the session ends.

## 3.6 Operational Architecture and User Journey (Customer & Store Workflow)

The operational construction of the platform is based on managing the life cycle of the photovoltaic energy system through the following integrated tracks:

### First: From the Customer's Side (Customer Journey)

**Pre-Sale Phase**

- **Choosing the facility type:** The possibility of specifying the nature of the place (a residential house or a commercial shop) to set the different consumption patterns.
- **Graphical interface for load calculation:** Providing a visual interface that allows the customer to specify the number of rooms and insert the appliances used with precision.
- **Adding detailed tools and items:** Choosing the appliances while specifying their technical specifications (such as choosing an air conditioner and specifying its capacity: 1 ton, 2 tons, etc.).
- **Specifying operating times and pattern:** Setting the operating hours of each appliance (morning periods, evening periods, or continuous 24-hour operation).
- **Automatic load calculation:** The software engine calculates the total power and the required daily energy based on the inputs.
- **Advanced filtering factor (Filtering Options):** Filtering and customization based on:
  1. The available financial budget.
  2. The size of the loads and the required production.
  3. The maximum number of panels available (Maximum Panels Limit), in proportion to the area available on the facility's roof.
  4. Compound merging: the possibility of combining more than one constraint together to arrive at the most suitable option.
  5. **ROI & Savings Calculator:** Measuring and analyzing the customer's expected annual savings by comparing the total cost of the system with the prices of current alternatives (such as generator amp subscriptions or state electricity), while determining the estimated time needed to recover the value of the system (Payback Period) and notifying the customer of the amount that will be saved annually after this period.

**Sale Phase**

- **Proposing the suitable system:** Presenting the combination of components and stores that fully match the filtering results and the engineering/financial constraints specified by the customer.
- **Choosing the suitable technician:** Browsing and choosing the certified installation technician in the area in order to complete the installation and commissioning.
- **Smart assistant (ChatBot):** Providing an automated responder dedicated to answering all of the customers' technical inquiries immediately.

**Post-Sale Phase**

- **Smart weather-linked alerts:** If storms or cloudy days are forecast during the day, the system sends an immediate alert containing guidance on rationalizing consumption to ensure sufficiency until the end of the day.
- **Continuous periodic maintenance tips:** Sending regular guidance on preventive maintenance (cleaning the panels and the inverter filters).
- **Communication channels with technicians:** Making direct communication with technicians available for emergency or periodic maintenance work.

### Second: From the Store and Suppliers' Side (Store & Supplier Ecosystem)

- **Supplier database management:** Integrating a wide network of suppliers and technicians, and providing wide options for parts (new and used).
- **Promotional offers system:** The possibility of stores offering and presenting special deals and discounts on components.
- **Smart Order Matching:** Based on the filtering results and the specifications requested by the customer, the system automatically suggests the store or supplier that holds the exactly required parts in order to facilitate the purchase.

## 3.7 Software and Engineering Mechanism of the Interactive Interface

In order for the platform to update the number of panels and batteries instantly whenever the user adds an appliance (for example "you added a television, so you now need an additional panel"), the system relies in software terms on a hierarchical data structure (Hierarchical Data Structure) and an update engine for power calculations (Reactive State & Sizing Engine), according to the following mechanism:

**Data Hierarchy**

The house is divided in the database into levels:

- **Level one:** The house (House / System Profile), which contains the list of rooms.
- **Level two:** The rooms (Rooms), such as: the living room, the bedroom, the kitchen.
- **Level three:** The appliances (Appliances), where appliances are chosen from a drop-down list or by drag and drop (Drag and Drop / Click to Add) inside the specified room.

**Appliance Node Model (a single appliance)**

- Running power (P_run, in watts).
- Starting power / inrush current (P_surge, for inductive appliances such as refrigerators and air conditioners).
- Default daily operating hours (h), with the possibility of the user modifying them.

**Real-Time Reactive Calculation Algorithm**

When the user adds or deletes an appliance in any room, the following happens in the interface state (Frontend State):

1. **Updating the total daily energy (E_total):**

$$E_{total} = \sum (\text{power of appliances in the rooms} \times \text{operating hours})$$

2. **Updating the maximum instantaneous power (P_peak)** to calculate the required inverter size, to ensure no outage occurs when appliances are run together.
3. **Automatically recalculating the size of the panels and batteries:** Comparing the new result with the available capacity table (for example: one panel gives 550 watts, and a battery is 100 amperes).
   - If consumption exceeds the current threshold capacity, the system triggers an immediate visual alert in the interface:

> "Adding this appliance increased your consumption by 400 watt-hours. The current system now requires adding an additional solar panel (550 W) and an additional battery to ensure continuous operation at night."

## 3.8 Development Environment and Tools Used in Implementation

Since we previously discussed the tools and technologies proposed for building our platform, the adoption of these tools did not come about randomly, but rather as the result of an engineering study of the system's requirements, so that each technology is assigned a specific task that serves the overall structure of the platform and takes into account the challenges of the local environment in Syria.

**1. Back end and the computational and physical engine:**

In the back-end processing layer, we rely on the Python language coupled with the high-performance framework (FastAPI or Flask), along with the possibility of integrating with PHP / Laravel to manage traditional administrative and commercial operations. The choice of Python is specifically due to its richness in scientific and mathematical libraries such as NumPy and SciPy, which we use to implement the Multiple-Choice Knapsack Problem (MCKP) mathematical optimization algorithm responsible for choosing the optimal combination of panels, batteries, and inverters within the constraints of the available budget. This environment also lets us program the physical equations of the Perez model to calculate the solar irradiance falling on tilted surfaces, estimate the cells' thermal losses, and calculate the instantaneous efficiency of the inverter with high accuracy, in addition to managing asynchronous communication (Asynchronous) with the OpenWeatherMap API to fetch weather forecasts and process them in real time.

**2. The artificial intelligence (AI) system and the hybrid architecture (RAG):**

On the artificial intelligence side, we choose to build the smart technical assistant based on the Retrieval-Augmented Generation (RAG) architecture using the LangChain and LlamaIndex frameworks to organize the query chains and extract data from the technical documents and the manufacturers' catalogs accurately, which reduces the phenomenon of hallucination (Hallucination) in engineering answers. At the level of large language models (LLMs), we adopt a hybrid approach that combines local operation via the Ollama tool using the Llama-3 model, and cloud integration via the Gemini API; this achieves a practical balance that ensures the smart assistant continues to work efficiently and with full privacy even in light of weak or interrupted internet connectivity in the local market, while benefiting from the advanced reasoning capabilities of cloud models when a connection is available.

**3. Database layer and storage management:**

As for storing and managing data, we adopt a dual storage structure that combines relational databases and vector databases:

- **Relational databases (MySQL or PostgreSQL):** We choose them to manage the system's core entities (user accounts, solar energy projects, details of rooms and appliances, store inventory and the changing prices of components, purchase orders, and installation and maintenance requests), because of the strict referential integrity (Referential Integrity) they provide, full support for transactions (ACID), and speed in executing the complex queries tied to the ERD diagram.
- **Vector databases (ChromaDB or FAISS):** We choose them to store the semantic indexes and the vector embeddings (Vector Embeddings) extracted from the technical catalog documents, which lets the smart assistant carry out extremely fast semantic search and match the queries of customers and technicians with the precise technical specifications of the available equipment.

**4. Front end, visual interaction, and reports:**

In the presentation and user-interaction layer, we choose modern frameworks such as (React.js or Vue.js) supported by the Tailwind CSS library to design a light, clean, and responsive user interface that gives the customer a smooth experience inside the Visual Load Studio for drawing rooms, distributing loads, and monitoring the instantaneous consumption curve. We also integrate the jsPDF library to generate detailed engineering and financial reports in PDF format directly from the browser without straining the server, which enables the customer to download the feasibility study and the details of the system and share them easily.

## 3.9 Conclusion

At the end of this chapter, we have laid the integrated engineering and architectural foundation for "our platform," moving from the stage of exploring market requirements and identifying practical problems to the stage of precise modeling and building the structural and behavioral diagrams of the system. This chapter included a comprehensive description of the functional and non-functional requirements, and the determination of the roles and permissions for all parties of the system (the customer, the supplier, and the installation technician), along with integration with external sources such as the weather-forecast interface (OpenWeatherMap API). These requirements were also translated into an interconnected system of standard engineering diagrams: beginning with the use case diagrams with the system, passing through the class diagram that embodied the object-oriented structure and the principles of inheritance and reuse, and arriving at the Entity-Relationship Diagram (ERD), which established a coherent relational database structure that ensures the integrity and completeness of the data, and the flowchart (Flowchart), which set the logical sequence of operations and algorithms from the moment of load planning until installation and follow-up. The chapter was concluded by determining the software and scientific technologies and tools, where the mathematical analysis libraries (NumPy and SciPy) came together to run the optimization algorithm (MCKP) and the physical calculation model (Perez), with the hybrid artificial intelligence architecture (RAG via LangChain, Ollama, and the Gemini API), to form together a clear and tight software roadmap, through which we move in the fourth chapter to the stage of actual implementation, building the interfaces, and testing the system's performance in a real operating environment.

---

# References

| Ref. No. | Scientists / Authors | Reference Title and Publisher | Concepts Taken in the Project | Official Reference Link |
|---|---|---|---|---|
| [1] | Dr. John A. Duffie; Dr. William A. Beckman | *Solar Engineering of Thermal Processes, Photovoltaics and Wind* (5th ed., 2020). Publisher: John Wiley & Sons | PSH calculations, engineering equations for panels and batteries (Cap_Ah, P_pv), I–V characteristics and the effect of temperature. | Publisher's official link |
| [2] | Prof. Silvano Martello; Prof. Paolo Toth | *Knapsack Problems: Algorithms and Computer Implementations* (1990). Publisher: John Wiley & Sons | Formulating the multiple-choice knapsack problem (MCKP), the objective function (Z), and managing budget and compatibility constraints. | University of Bologna research repository |
| [3] | Patrick Lewis et al. | *Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks* (NeurIPS 2020). Publisher: Meta AI & NeurIPS | Dual-memory architecture, embedding, chunking, and semantic search, and Vector representation of documents. | Research paper via ArXiv |


---

# Appendix A

# Additional Interface, Branding, and UX Requirements

This appendix adds new requirements to the project. It does not modify any of the content above.

## A.1 Language Switching (Bilingual Interface)

- The website shall include a **language toggle button** to switch between **Arabic** and **English**.
- **English is the default (primary) language** of the platform.
- When Arabic is selected, the whole layout shall switch to right-to-left (RTL) direction, and mirror to left-to-right (LTR) when English is selected.
- The selected language shall be remembered for the user's next visit.

## A.2 Typography

**Arabic typography**

- **Main and important headings:** an artistic / abstract decorative display typeface (calligraphic and expressive in character).
- **All other Arabic text** (body text, labels, buttons, menus, tables): the **Modern Ruqaa script (Khat Al-Ruqah)**, a contemporary take on the traditional style (traditional-contemporary).

**English typography**

- A natural, clean, and modern typeface that suits the look of the website (for example, a humanist or geometric sans-serif), with a consistent type scale for headings, body text, and captions.

> Suggested (non-binding) font candidates, to be confirmed during design: Arabic headings, Lalezar / Rakkas / Katibeh; Arabic body, Aref Ruqaa; English, Inter or Plus Jakarta Sans. Every font shall have a proper fallback stack.

## A.3 Visual Style: Capsule, Liquid Glass, and Aurora UI

- **Capsule / circular shapes:** Interface elements (navigation bar, buttons, toggles, cards, chips, input fields) shall use fully rounded, pill-shaped or circular forms.
- **Apple-style Liquid Glass:** Surfaces shall appear as translucent glass that blurs and **refracts the light and content behind it**, with soft specular highlights, thin luminous edges, and subtle depth. The light-bending effect shall be most visible at the **lower edge** of the glass elements.
- **Aurora UI:** Backgrounds shall use soft, blurred, flowing gradient glows (aurora-like color fields) built from the brand palette, placed behind the glass surfaces so that the glass effect is clearly visible.
- Motion shall be smooth and subtle (gentle transitions and slow background drift), and shall respect the user's "reduce motion" setting.
- A solid, higher-opacity fallback shall be provided for devices or browsers that cannot render the glass blur effect well, so that readability is never lost.

## A.4 Light and Dark Modes

- The website shall include a **toggle button for switching between Light Mode and Dark Mode**.
- **Light Mode is the default mode.**
- The chosen mode shall be remembered for the user's next visit.
- Both modes shall use the same brand palette (see A.5), with the glass and aurora effects adapted to each mode.

## A.5 Color Palette and Usage Ratio

| Role | Color | Hex | Share of the interface |
|---|---|---|---|
| Primary | Deep navy | `#071E3D` | 50% |
| Secondary | Amber orange | `#FF9A00` | 30% |
| Third | Lime | `#D4F128` | 10% |
| Fourth (highlight) | Vivid pink-red | `#FE2553` | 10% |

Usage notes:

- The shares add up to 100% and describe the overall visual weight of each color across the interface.
- The **highlight color** `#FE2553` shall be reserved for the most important emphasis points (for example, critical alerts, key calls to action, and important indicators).
- Text and interactive elements shall keep sufficient contrast in both modes (for example, the lime color should be used mainly as an accent, and on dark or deep-navy backgrounds rather than as text on white).

## A.6 Simple User Experience (UX)

- The user experience shall be **simple and uncluttered**, with **few buttons**, so the user is never confused or overloaded.
- Each screen shall have **one clear primary action**.
- The main navigation shall be kept short, and the only persistent global controls shall be the **language toggle** and the **Light/Dark toggle**.
- Complex or advanced options shall be hidden by default and revealed only when needed (progressive disclosure).
- Tasks (such as the load calculation) shall be guided as short, clear steps, with plain wording and helpful hints instead of technical jargon.
