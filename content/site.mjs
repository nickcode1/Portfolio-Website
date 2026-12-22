// Site-wide content. Every fact here comes from the old site, its git history or resume.pdf.

export default {
    url: 'https://thenickharrison.ca',
    name: 'Nicholas Harrison',
    email: 'n.harrison@mail.utoronto.ca',
    resume: '/resume.pdf',
    github: 'https://github.com/nickcode1',
    linkedin: 'https://www.linkedin.com/in/nickharrison-/',

    home: {
        title: 'Nicholas Harrison, robotics and mechanical engineering',
        description: 'Nicholas Harrison, MEng robotics student at the University of Toronto: a fixed-wing drone, ESP32 quadcopter firmware and a model predictive controller.',
        intro: 'I’m an MEng robotics student at the University of Toronto. I’ve built a quadcopter on my own ESP32 firmware, a predictive controller that plays Flappy Bird and, with a team, a fixed-wing drone.',
        moreHeading: 'Other projects'
    },

    about: {
        title: 'About',
        description: 'About Nicholas Harrison: education, experience, publications and contact.',
        photo: {
            src: 'images/profile.jpg',
            alt: 'Nicholas Harrison in a suit, standing in front of a University of New Brunswick engineering banner.'
        },
        bio: [
            'I’m studying for an MEng in robotics at the University of Toronto, in the Department of Mechanical and Industrial Engineering. Before that I studied mechanical engineering at the University of New Brunswick, in the mechatronics option with a minor in math, and graduated with first division.',
            'I work across mechatronics, control systems and embedded firmware. I’m based in Toronto and looking for a summer 2027 internship.'
        ],
        education: [
            { dates: '2026–2028', title: 'MEng, robotics', org: 'University of Toronto', detail: 'Department of Mechanical and Industrial Engineering' },
            { dates: '2026', title: 'BSc, mechanical engineering, first division', org: 'University of New Brunswick', detail: 'Mechatronics option, minor in math' }
        ],
        experience: [
            {
                dates: 'Sept 2026 – present',
                title: 'Driverless and vehicle dynamics member',
                org: 'University of Toronto Formula Racing',
                detail: 'Implemented an algorithm that detects and filters duplicate cones in LiDAR and camera data. Developed the key metrics used to evaluate the car’s performance in simulation.'
            },
            {
                dates: 'Sept 2026 – present',
                title: 'Teaching assistant',
                org: 'University of Toronto, Department of Mechanical Engineering',
                detail: 'Give feedback on student assignments and term projects done in SolidWorks.'
            },
            {
                dates: 'Jan – Aug 2026',
                title: 'Vehicle dynamics and control research intern',
                org: 'Intelligent Mobility and Robotics Lab',
                detail: 'Worked with the University of Waterloo’s Department of Mechanical and Mechatronics Engineering and UNB master’s students on a physics-informed speed and braking advisory system for heavy trucks. Built the foundation of a vehicle dynamics control algorithm for safer Class 8 truck operation, and co-authored the resulting paper, accepted at VEIC 2026. Developing a 7-DOF model for autonomous adaptive suspension.'
            },
            {
                dates: 'May – July 2026',
                title: 'Project coordinator',
                org: 'EllisDon',
                detail: 'Supported the project manager in planning and execution. Tracked KPIs and progress, flagged schedule variances and risks, and ran change control: documenting scope changes and assessing their schedule and cost impact.'
            },
            {
                dates: 'Sept 2025 – July 2026',
                title: 'Drivetrain lead',
                org: 'UNB Formula Racing',
                detail: 'Built the drivetrain CAD models and assemblies in SolidWorks for manufacturing. Ran FEA on mounting structures and shafts to verify their strength and find material that could be removed. Sized the mount bearings from their maximum dynamic radial load, a factor of safety and the required bearing life.'
            }
        ],
        publications: [
            {
                citation: 'Zhang, Q., Jiang, X., Harrison, N., Ali, S., Khirallah, Y. and Lu, Y. (2026, September). CurveGuard: A Physics-Informed Predictive Speed and Braking Advisory System for Heavy Trucks. 2026 International Conference on Vehicle Engineering and Intelligent Control (VEIC), SAE.',
                summary: 'A predictive speed advisory system that uses geospatial data and vehicle dynamics to make transport trucks safer.'
            }
        ]
    },

    // Old addresses. Files are rewritten as redirect pages; hash routes are caught on the home page.
    redirects: {
        files: {
            'project-suspension-model.html': '/about/',
            'project-trading-simulator.html': '/'
        },
        hashes: {
            '/': '/',
            '/archive': '/',
            '/config': '/',
            '/personnel': '/about/',
            '/research': '/about/#publications',
            '/contact': '/about/#contact'
        }
    }
};
