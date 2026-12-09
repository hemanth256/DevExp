const portfolio = {
  "projects": [
    {
      "n": "SentinelCore",
      "c": "AI HARDWARE",
      "pic": "sentinelcore",
      "d": "A reliability-aware coprocessor for Edge AI workloads.",
      "tech": "Verilog, FPGA, systolic MAC array, MBIST, LBIST",
      "detail": "The reported prototype uses signed 8-bit operands in a configurable 16×16 array. The research architecture also explores packed operations and additional precision modes.",
      "status": "Architecture and RTL development are underway. Memory and logic self-test, fault diagnosis and a reliability wrapper are in development. SkyWater 130 nm is a longer-term ASIC target.",
      "keys": "sentinel core silicon semiconductor chip hardware fault self healing reliable accelerator dft",
      "slug": "sentinelcore",
      "question": "How can an AI accelerator check its own health while it computes?",
      "problem": "Low-precision hardware trades numerical range for efficient arithmetic. In a reliability-sensitive system, a fast result is only useful if faults can also be detected.",
      "approach": "The compute side is a grid of multiply–accumulate units. The diagnostic side is designed to test memory and logic and collect evidence of hardware faults.",
      "plain": "Think of it as a calculator with a built-in test bench. One part runs AI arithmetic, while another is being designed to check the circuitry that produced the answer.",
      "flow": [
        "Schedule arithmetic",
        "Accumulate in parallel",
        "Check hardware health"
      ],
      "track": "Hardware",
      "stage": "FPGA prototype",
      "contribution": "Configurable RTL for a 16 × 16 multiply–accumulate array",
      "evidence": "The reported Artix-7 build met its 100 MHz timing constraint. Independent fault detection and recovery are the next verification milestones."
    },
    {
      "n": "Respiratory Monitor",
      "c": "SENSOR FUSION",
      "pic": "respiratory",
      "d": "Contactless breathing analysis with on-device intelligence.",
      "tech": "ESP32, ultrasonic sensing, infrared sensing, Kalman filter, 1D CNN, TinyML",
      "detail": "Ultrasonic and infrared measurements feed a real-time signal-processing pipeline. A 1D Kalman filter and on-device CNN support five-class respiratory anomaly classification.",
      "status": "Indian patent application 202541077430 A was published. The research manuscript was accepted for publication in Elsevier’s Information Fusion.",
      "keys": "breath breathing medical health patent paper journal publication research respiratory monitor ultrasound",
      "slug": "respiratory-monitor",
      "question": "Can breathing patterns be measured without a body-worn sensor?",
      "problem": "Individual sensors can be noisy. The design brings two types of measurements together so a small embedded system can extract a breathing pattern.",
      "approach": "Ultrasonic proximity and infrared sensing supply complementary measurements. Filtering smooths the signal before an on-device classifier assigns a respiratory pattern to one of five classes.",
      "plain": "It watches for the small changes associated with breathing, smooths out noise and classifies the resulting pattern on the device.",
      "flow": [
        "Sense movement and heat",
        "Filter the signal",
        "Classify on ESP32"
      ],
      "track": "Hardware",
      "stage": "Research prototype",
      "contribution": "Dual-sensor acquisition, signal filtering and on-device classification",
      "evidence": "Indian patent application 202541077430 A was published. The manuscript was accepted by Information Fusion."
    },
    {
      "n": "RISC-V Processor",
      "c": "PROCESSOR DESIGN",
      "pic": "riscv",
      "d": "A processor built from the datapath up in Verilog.",
      "tech": "Verilog, RISC-V ISA, ALU, register file, SPI",
      "detail": "For e-Yantra Logic Quest, Hemanth implemented instruction decoding, control logic, arithmetic and register operations for a single-cycle CPU, and tested the supported instruction set.",
      "status": "The single-cycle implementation was extended toward a multi-stage pipelined architecture. The Logic Quest work also included SPI communication logic.",
      "keys": "risc risc-v cpu processor logic quest pipeline pipelined",
      "slug": "risc-v-processor",
      "question": "What happens inside a CPU between decoding an instruction and writing its result?",
      "problem": "A processor has to coordinate data movement and control signals for every supported instruction. Building the datapath in RTL makes those decisions explicit.",
      "approach": "The register file supplies operands and the ALU performs the selected operation. Control logic connects decoding, execution and the result written back to the processor state.",
      "plain": "It is a processor built from individual digital building blocks. Hemanth wrote how each block behaves and checked that supported instructions produce the intended result.",
      "flow": [
        "Decode instruction",
        "Select operands and execute",
        "Write back result"
      ],
      "track": "Hardware",
      "stage": "RTL implementation",
      "contribution": "Instruction decoding, register file, ALU and processor control",
      "evidence": "The single-cycle design was tested against its supported instructions. A multi-stage pipeline is the next architectural step."
    },
    {
      "n": "CSRR Food Sensor",
      "c": "MICROWAVE SENSING",
      "i": "wave",
      "d": "A disposable RF sensing card for food adulteration.",
      "tech": "CSRR antenna, RF sensing, microwave response",
      "detail": "A complementary split-ring resonator is paired with a reader to sense changes in the electromagnetic properties of food samples.",
      "status": "The card and reader concept is in development. Calibrated response features are being explored to identify adulterants and estimate concentration.",
      "keys": "rf food adulteration antenna csrr microwave disposable",
      "slug": "csrr-food-sensor",
      "question": "Could a disposable card reveal changes in a food sample through its RF response?",
      "problem": "Food composition affects electromagnetic properties. A calibrated resonant structure offers a way to investigate those changes with a reusable reader.",
      "approach": "A complementary split-ring resonator interacts with a sample on the card. The reader measures the RF response so shifts can be studied against calibration data.",
      "plain": "The card acts like a tiny tuned sensor. A sample can change how it responds to radio waves, and the project explores what that change reveals.",
      "flow": [
        "Load sample",
        "Read resonance",
        "Compare RF features"
      ],
      "track": "Hardware",
      "stage": "Sensing concept",
      "contribution": "Resonator-based sensing card and reader architecture",
      "evidence": "The design explores how a sample changes the microwave response. Calibration and concentration estimation are under study."
    },
    {
      "n": "KineGuard",
      "c": "WEARABLE ROBOTICS",
      "i": "wave",
      "d": "A wearable prototype for real-time movement constraints.",
      "tech": "ESP32, MPU6050, BMP180, APDS9960, OLED",
      "detail": "The wearable combines sensor fusion, velocity-dependent thresholds and micro-tremor fatigue analysis with visual and buzzer feedback.",
      "status": "Advanced to the IEEE Sensors Council MYOSA 5.0 prototype development phase and received a USD 250 development kit.",
      "keys": "kineguard wearable fatigue movement kit myosa kinematic",
      "slug": "kineguard",
      "question": "How can a wearable give movement feedback while accounting for speed and fatigue?",
      "problem": "A fixed threshold can miss the difference between slow and fast movement. This prototype combines several sensor inputs with thresholds that change with velocity.",
      "approach": "An ESP32 processes sensor readings and checks motion against kinematic constraints. An OLED and buzzer deliver feedback, while micro-tremor analysis explores fatigue.",
      "plain": "It is a wearable movement coach in prototype form. It observes motion and gives immediate feedback when a movement crosses its configured limits.",
      "flow": [
        "Sense movement",
        "Evaluate constraints",
        "Provide feedback"
      ],
      "track": "Hardware",
      "stage": "Wearable prototype",
      "contribution": "Embedded sensing and velocity-dependent movement feedback",
      "evidence": "The prototype advanced to IEEE Sensors Council MYOSA 5.0 prototype development and received a US$250 development kit."
    },
    {
      "n": "Niti Vahan",
      "c": "AUTONOMOUS ROBOTICS",
      "i": "robot",
      "d": "Simulated navigation for an Ackermann-steered vehicle.",
      "tech": "Python, CoppeliaSim, PID, Stanley control, lane detection",
      "detail": "The e-Yantra Robotics Competition project explores autonomous junction handling, pick-up and drop-off, path planning and precision parking.",
      "status": "Navigation and control are in development in simulation.",
      "keys": "niti vahan autonomous vehicle parking car ackermann",
      "slug": "niti-vahan",
      "question": "How can a simulated vehicle steer through junctions and park accurately?",
      "problem": "An Ackermann-steered vehicle cannot move sideways into place. Navigation must plan a feasible path and continuously correct steering as the vehicle follows it.",
      "approach": "Lane detection and path planning guide the simulated vehicle. PID and Stanley control are used for navigation tasks, including junctions, pick-up and drop-off, and parking.",
      "plain": "A virtual car has to decide where to go and keep its wheels following that path. The simulation lets Hemanth explore steering and navigation together.",
      "flow": [
        "Detect lanes",
        "Plan a path",
        "Control steering"
      ],
      "track": "Software",
      "stage": "Simulation",
      "contribution": "Navigation and steering control for an Ackermann vehicle",
      "evidence": "Navigation, junction handling and parking are being developed in simulation."
    },
    {
      "n": "CareLink PHR",
      "c": "HEALTH SYSTEMS",
      "i": "grid",
      "d": "A patient-centric architecture for sharing health records.",
      "tech": "HL7 FHIR, consent management, role-based access",
      "detail": "Hemanth architected workflows for secure record sharing, prescriptions and interoperable personal health records.",
      "status": "CareLink placed fourth nationally in PALS ANALYZE.",
      "keys": "carelink phr record records pals hackathon fourth interoperability",
      "slug": "carelink-phr",
      "question": "How can patients share health records while retaining control over access?",
      "problem": "A record-sharing workflow has to account for patient consent, different professional roles and the exchange of data between systems.",
      "approach": "The product architecture covers consent, permissions, prescriptions and secure sharing. HL7 FHIR provides the interoperability framework for the proposed record workflow.",
      "plain": "It is a design for sharing patient records. Patients can grant access, and each participant sees information according to their role.",
      "flow": [
        "Capture consent",
        "Check permissions",
        "Share a record"
      ],
      "track": "Software",
      "stage": "Product architecture",
      "contribution": "Consent, access control and interoperable health-record workflows",
      "evidence": "The CareLink entry placed fourth nationally at the PALS ANALYZE Hackathon."
    },
    {
      "n": "BioTrace",
      "c": "CLINICAL DATA SCIENCE",
      "i": "wave",
      "slug": "biotrace",
      "d": "A research concept for reading biochemical markers together across repeat laboratory visits.",
      "tech": "Longitudinal modelling, patient-level validation, explainable AI",
      "question": "What can repeat laboratory measurements reveal about a person’s usual biochemical pattern?",
      "problem": "Two people with the same current measurement can have different histories. A single reference interval leaves out the direction of change and relationships among markers.",
      "approach": "BioTrace proposes comparing each result with a population interval, an individual baseline, and the expected pattern across a panel. Each comparison answers a different question about change.",
      "detail": "The proposed first experiment compares a population-only baseline with models that add personal history and cross-marker features. Patients would be separated across evaluation sets, with only earlier visits used to construct each baseline.",
      "status": "Literature synthesis and study design. Dataset access, a defined outcome, clinical collaboration and independent validation are still needed. No clinical performance results are reported.",
      "plain": "BioTrace asks whether comparing several lab results over time can reveal more than reading each number alone. It is currently a research proposal.",
      "keys": "biotrace software biochemical laboratory longitudinal reports analyte baseline uncertainty",
      "flow": [
        "Harmonize units and timestamps",
        "Compare personal and population baselines",
        "Evaluate on held-out patients"
      ],
      "track": "Software",
      "stage": "Study design",
      "contribution": "Literature synthesis and a patient-level evaluation plan",
      "evidence": "The proposed comparison tests whether personal history improves on a population baseline. Clinical performance awaits validation."
    }
  ],
  "facts": [
    [
      "Hardware & tools",
      "RTL design and FPGA prototyping with Verilog, SystemVerilog, Vivado, Vitis, Quartus Prime and ModelSim. Embedded work includes ESP32, Python and TinyML."
    ],
    [
      "Education",
      "B.Tech in Electronics and Communication Engineering at Jawaharlal College of Engineering and Technology, Palakkad, under APJ Abdul Kalam Technological University (2023–2027)."
    ],
    [
      "Leadership",
      "IEDC student lead at JCET from 2026. In 2025, Hemanth served as IEEE CASS Kerala Chapter webmaster and IEEE R10 ACEI Entrepreneurship Ambassador for Kerala."
    ]
  ]
};
