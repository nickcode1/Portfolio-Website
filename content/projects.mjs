/*
 * Projects, in the order they appear on the home page.
 * The first project spans the full width, the next two sit side by side, the rest are cards, three to a row.
 * Adding a project means adding an entry here and running `node scripts/build.mjs`.
 *
 * Fields
 *   slug        URL: /projects/<slug>/
 *   title       sentence case
 *   year        shown on the home page
 *   context     course, event or "Personal project"
 *   when        term and duration, shown under the outcome
 *   outcome     one sentence giving the result; first line of the project page and its meta description
 *   summary     home page, under the image: what it is and what was hard about it (featured projects only)
 *   line        home page card: one line (other projects only)
 *   hero        the best image: a figure (see below)
 *   legacy      old addresses that should redirect here: { file, hash }
 *   body        blocks, in order:
 *     { h: 'Heading that is specific to this project' }
 *     { p: 'Paragraph. Inline HTML allowed.' }
 *     { list: ['Item', ...] }
 *     { table: { caption, head: [...], rows: [[...], ...] } }
 *     { figure: Figure }
 *     { figures: [Figure, Figure], caption }   side by side at equal height
 *     { links: [{ label, href }] }
 *
 * Figure
 *   { src, alt, caption, size, format, temperature, exposure }
 *   { video, poster, alt, caption, size }
 *   size: 'reading' (text column, default), 'wide' (8 columns) or 'full' (all 12 columns)
 *   trim: true removes empty transparent margins around a render (never any of the part itself)
 *   card (hero only): home page cards crop to 4:3; 'whole' fits the entire image instead, 'left' crops from the right
 *   blend: true lets the page colour show through a diagram saved on solid white
 *   format: 'png' for diagrams and screenshots; photos and renders default to jpg
 *   temperature / exposure: white balance (K, negative cools) and exposure (EV) correction only
 */

export default [
    {
        slug: 'fixed-wing-drone',
        title: 'Fixed-wing drone',
        year: '2025',
        context: 'Course project, ME 5953 Embedded Flight Control Systems',
        when: 'Fall 2025, 3 months',
        outcome: 'We designed, built and flight-tested a fixed-wing drone with a foamboard chassis, a 3D-printed wing frame and an IMU-based PID autopilot.',
        summary: 'A foamboard aircraft with a PID autopilot and a 3D-printed wing that had to meet a weight limit; lightweight PLA cut the wing’s mass by 65 percent.',
        hero: {
            src: 'images/Projects/EFC/top view.png',
            alt: 'The finished fixed-wing drone photographed from above: a long straight wing covered in grey tape, a narrow white fuselage and a white tail.',
            caption: 'The finished aircraft from above. The white panels at the outer trailing edges of the wing are the ailerons.',
            size: 'full'
        },
        legacy: { file: 'project-RC Plane1.html', hash: '/archive/fixed-wing' },
        body: [
            { p: 'The wing had to stay within a weight limit and still be durable. Its skeleton is a row of 3D-printed ribs in the SG6040 airfoil section, joined by carbon-fibre rods. Printing the ribs in lightweight PLA instead of regular PLA cut the wing’s mass by 65 percent.' },
            { figure: {
                src: 'images/Projects/EFC/frame.png',
                alt: 'CAD model of the wing skeleton: red airfoil-shaped ribs threaded onto two grey rods.',
                caption: 'Wing skeleton in CAD. The carbon-fibre rods pass through every rib and act as the spars.',
                size: 'wide'
            } },
            { figure: {
                src: 'images/Projects/EFC/Aileron Servo Mount ME5953 With 6.5 inch Chord v13.png',
                alt: 'CAD model of a red, wedge-shaped aileron servo mount with a rectangular servo pocket.',
                caption: 'Aileron servo mount, sized for the wing’s 6.5-inch chord. The servo sits in the rectangular pocket.',
                trim: true
            } },
            { h: 'The autopilot holds roll and pitch against reference angles' },
            { p: 'The flight controller reads pitch, roll and yaw from an MPU-6050 IMU. A PID controller compares measured roll and pitch with reference angles. The size of each error sets how far the ailerons and elevator deflect, and its sign sets the direction, so the aircraft holds its attitude without pilot input.' },
            { figure: {
                src: 'images/Projects/EFC/AutopilotFlowchart.drawio.png',
                alt: 'Flowchart of the autopilot: set reference roll and pitch, measure roll and pitch with the IMU, compute the difference in a PID controller, then set elevator and aileron deflections.',
                caption: 'Autopilot logic. Roll errors drive the ailerons in opposite directions on each side; pitch errors drive the elevator.',
                size: 'full',
                format: 'png'
            } },
            { h: 'The brief covered airfoil choice, wing geometry, forces and control' },
            { list: [
                'Choose an airfoil from airfoil data',
                'Set the wing’s twist, sweep and dihedral or anhedral',
                'Size the span and chord to produce the lift required',
                'Calculate the aerodynamic forces on the wing and fuselage',
                'Calculate how the wingtips change lift and drag',
                'Design and build a durable wing within the weight limit',
                'Design a control algorithm that keeps the aircraft level without pilot input'
            ] },
            { links: [{ label: 'Flight test video on YouTube', href: 'https://www.youtube.com/watch?v=eBkKeZWz6Xw' }] }
        ]
    },
    {
        slug: 'quadcopter',
        title: 'Quadcopter drone',
        year: '2026',
        context: 'Personal project',
        when: 'Summer 2026',
        outcome: 'I built a quadcopter around my own ESP32 flight-control firmware and fly it with an Xbox controller.',
        summary: 'A quadcopter on my own ESP32 flight firmware; the hard part was debugging a misaligned IMU axis that tipped it on takeoff, a faulty ESC and low-battery cutoffs.',
        hero: {
            src: 'images/Projects/Quadcopter/top side ortographic.png',
            alt: 'Render of the quadcopter from above at an angle: a white body with four white propellers on orange motors, on a black background.',
            caption: 'Render of the airframe, designed in SolidWorks.',
            size: 'wide'
        },
        legacy: { file: 'project-quadcopter-drone.html', hash: '/archive/quadcopter' },
        body: [
            { p: 'Most of the work was debugging hardware and firmware together. A misaligned IMU axis made the drone tip on takeoff, one ESC was faulty, and the battery voltage kept triggering low-battery cutoffs.' },
            { h: 'One driveMotors() function mixes roll, pitch and yaw for all four motors' },
            { p: 'The flight controller is an ESP32. It reads the Xbox controller through the Bluepad32 library and drives the ESCs through ESP32Servo. A driveMotors() function I wrote blends the roll, pitch and yaw commands into a separate speed for each motor. Orientation comes from an MPU6500 IMU, and stabilisation uses PID control.' },
            { figure: {
                src: 'images/Projects/Quadcopter/Top view.png',
                alt: 'Render of the quadcopter from directly above: a square white body with an arm and motor at each corner.',
                caption: 'Render from above: the four motors whose speeds driveMotors() sets.',
                size: 'wide'
            } },
            { h: '1400KV motors on 40A ESCs, powered by a 3S LiPo' },
            { table: {
                caption: 'Main components',
                head: ['Part', 'Component'],
                rows: [
                    ['Flight controller', 'ESP32'],
                    ['IMU', 'MPU6500'],
                    ['Motors', 'A2212/10T 1400KV brushless'],
                    ['ESCs', '40A brushless'],
                    ['Battery', '3S LiPo'],
                    ['Pilot input', 'Xbox controller via Bluepad32'],
                    ['Airframe CAD', 'SolidWorks']
                ]
            } },
            { figure: {
                src: 'images/Projects/Quadcopter/Motor View.jpeg',
                alt: 'Close-up render of an orange and grey brushless motor under a white propeller.',
                caption: 'Close-up render of a motor on its arm.'
            } }
        ]
    },
    {
        slug: 'flappy-bird-mpc',
        title: 'Flappy Bird predictive controller',
        year: '2026',
        context: 'Personal project',
        when: 'May 2026, 2 weeks',
        outcome: 'I wrote a model predictive controller that plays my Flappy Bird clone with no input; in the demo it reaches a score of 413 without crashing.',
        summary: 'A model predictive controller that plays Flappy Bird by itself; searching every flap sequence grows as 2<sup>N</sup>, so I moved to beam search: 790 sequences for a 100-step horizon.',
        hero: {
            video: 'Videos/Demo with planning.mp4',
            poster: 'images/Projects/Flappy/frames/demo-with-planning-36s.png',
            alt: 'The Flappy Bird clone with a red dashed line showing the controller’s planned path through the pipes.',
            caption: 'The red dashed line is the input sequence the controller has chosen, simulated forward through the next pipes.',
            format: 'png'
        },
        legacy: { file: 'project-flappyBirdAI.html', hash: '/archive/flappy-mpc' },
        body: [
            { p: 'The controller makes one choice each frame: flap or don’t. Looking N frames ahead means scoring 2<sup>N</sup> input sequences every frame, which is O(N·2<sup>N</sup>) work. For a 100-step horizon that is 2<sup>100</sup>, about 1.27 × 10<sup>30</sup> sequences per timestep. Making that search tractable was the main problem.' },
            { h: 'Beam search cuts a 100-step search from 2<sup>100</sup> sequences to 790' },
            { p: 'I changed the search to a beam search. Instead of expanding every sequence, it keeps only the B lowest-cost sequences, so a horizon of N needs 2B(N − log<sub>2</sub>B + 1) − 2 evaluations. With N = 100 and a beam width of 4, that is 790 sequences per timestep.' },
            { table: {
                caption: 'Sequences evaluated per timestep for a 100-step horizon',
                head: ['Search', 'Sequences'],
                rows: [
                    ['Exhaustive, first version', '2<sup>100</sup> ≈ 1.27 × 10<sup>30</sup>'],
                    ['Beam search, B = 4', '790']
                ]
            } },
            { h: 'Each sequence is scored on gap position, speed, flaps and crashes' },
            { p: 'I simulate each candidate sequence forward and score it with a cost function of four terms: the bird’s distance from the centre line of the pipe gap, its velocity, whether it flaps and whether it crashes. The controller applies only the first input of the cheapest sequence, then searches again on the next frame.' },
            { figure: {
                src: 'images/Projects/Flappy/Flappy MPC Algo.drawio.png',
                alt: 'Flowchart: generate the game, read pipe and bird positions, choose a sequence length N, generate all 2^N input sequences, simulate and score each one, apply the first input of the cheapest, then repeat.',
                caption: 'The first version’s loop. Only the first input of the lowest-cost sequence reaches the bird before the search starts again from the new positions.',
                format: 'png',
                blend: true
            } },
            { h: 'A clone of the game came first' },
            { p: 'The idea came from a video of a neural network learning Flappy Bird through reinforcement learning; I wanted to see whether model predictive control could do the same. I built a clone in Python with Pygame so I had a version I could manipulate, and matched it closely to the original before starting on the controller.' },
            { figure: {
                video: 'Videos/Flappy AI Demo.mp4',
                poster: 'images/Projects/Flappy/frames/flappy-ai-demo-40s.png',
                alt: 'The Flappy Bird clone being played by the controller, with a speed multiplier shown on screen.',
                caption: 'The controller playing with no input from me, sped up from 1x to 16x. The clip ends at a score of 413 without a crash.',
                format: 'png'
            } },
            { links: [{ label: 'Source code on GitHub', href: 'https://github.com/nickcode1/Flappybird_Control' }] }
        ]
    },
    {
        slug: 'ball-collecting-robot',
        title: 'Ball-collecting robot',
        year: '2024',
        context: 'Course project, ME 4683 Mechatronics Applications',
        when: 'Fall 2024, 3 months',
        outcome: 'In a team of two, we built a remote-controlled robot with a jointed arm to collect and store balls in the course’s final competition.',
        line: 'RC robot with a jointed arm, built for a ball-collecting contest',
        hero: {
            src: 'images/Projects/Mechatronics Applications/Main Assembly v100 angle 1.png',
            alt: 'CAD render of the robot: a four-wheeled chassis with yellow wheels, a blue jointed arm with a gripper, and a black claw.',
            caption: 'Final assembly in CAD: drive chassis, jointed arm and gripper.',
            card: 'whole',
            size: 'full',
            trim: true
        },
        legacy: { file: 'project-Ball-Sorter.html', hash: '/archive/ball-sorter' },
        body: [
            { p: 'Mechatronics Applications ended in a competition: teams of two built robots to collect and store as many balls as possible. Ours is a four-wheeled remote-controlled chassis carrying a jointed arm. We programmed it in C and used inverse kinematics for the arm.' },
            { h: 'The collector arm reached its third version' },
            { figures: [
                {
                    src: 'images/Projects/Mechatronics Applications/Container Collector Prototype .png',
                    alt: 'Photo of the printed blue collector arm on its base, with servos and loose wiring.',
                    caption: 'Printed prototype of the collector, wired for testing.'
                },
                {
                    src: 'images/Projects/Mechatronics Applications/Container Collector Assembly MKIII v61.png',
                    alt: 'CAD render of the blue collector arm with black servos and a gripper.',
                    caption: 'Mark III of the collector in CAD.',
                    trim: true
                }
            ] },
            { figure: {
                video: 'Videos/Collector Demo.mp4',
                poster: 'images/Projects/Mechatronics Applications/frames/collector-demo-5s.png',
                alt: 'Phone video of the printed collector arm moving on a desk, wired to a breadboard.',
                caption: 'The printed collector arm running on the bench, wired to a breadboard.'
            } },
            { figure: {
                src: 'images/Projects/Mechatronics Applications/Main Assembly v100 angle 2.png',
                alt: 'CAD render of the robot from the opposite side, showing a red circuit board on the white deck.',
                caption: 'The final assembly from the other side, with the circuit board on the deck.',
                size: 'wide',
                trim: true
            } },
            { links: [{ label: 'Competition video on YouTube', href: 'https://www.youtube.com/watch?v=3nJIN5rSFaw' }] }
        ]
    },
    {
        slug: 'landing-gear',
        title: 'Retractable landing gear',
        year: '2023',
        context: 'Course project, ME 2145 Kinematics and Dynamics',
        when: 'Winter 2023, 3 months',
        outcome: 'We designed a retractable landing gear for a 700 kg aircraft, driven only by a linear actuator and stowing inside a 0.86 m by 0.55 m fuselage bay.',
        line: 'Gear for a 700 kg aircraft that retracts by linear actuator alone',
        hero: {
            src: 'images/Projects/Landing Gear/Ortho1.png',
            alt: 'Render of the landing gear assembly on a light blue background: a wheel on a vertical strut, with linkages rising to the upper right.',
            caption: 'The gear assembly, extended.',
            size: 'wide'
        },
        legacy: { file: 'project-landing-gear.html', hash: '/archive/landing-gear' },
        body: [
            { p: 'Extended, the gear had to put the wheel hub 0.52 m below the fuselage. Retracted, the whole mechanism had to fit inside a cavity only 0.55 m high and 0.86 m wide, and a linear actuator was the only drive allowed.' },
            { table: {
                caption: 'Design requirements',
                head: ['Requirement', 'Value'],
                rows: [
                    ['Drive', 'Linear actuator only'],
                    ['Wheel hub below fuselage, extended', '0.52 m'],
                    ['Tire diameter', '0.3 m'],
                    ['Maximum aircraft weight', '700 kg'],
                    ['Retracted', 'Fully inside the fuselage'],
                    ['Fuselage cavity', '0.86 m wide, 0.55 m high']
                ]
            } },
            { figure: {
                src: 'images/Projects/Landing Gear/Locking Mechanism.png',
                alt: 'Close-up render of a black clamp-like locking part on a grey tube.',
                caption: 'Close-up of the locking mechanism.'
            } }
        ]
    },
    {
        slug: 'skysweep',
        title: 'SkySweep',
        year: '2026',
        context: 'University hackathon, second place',
        when: '2026, under 20 hours',
        outcome: 'Our team built a camera-based drone detection and tracking turret in under 20 hours and placed second at a university hackathon.',
        line: 'Camera-based drone tracking turret, second place at a hackathon',
        hero: {
            video: 'Videos/Airport Control Demo.mp4',
            poster: 'images/Projects/SKYSWEEP/frames/airport-control-demo-18s.png',
            alt: '3D simulation of an airport at night: green towers around three runways, with lines from the towers to aircraft and birds, and detection counters at top left.',
            caption: 'Airport deployment demo. Towers around the runways track aircraft and birds; the counters at top left show live detections.',
            size: 'wide'
        },
        legacy: { file: 'project-SkySweep.html', hash: '/archive/skysweep' },
        body: [
            { p: 'We chose to detect drones with cameras alone. Optical detection emits no radio signal and doesn’t disrupt the local spectrum, unlike RF jamming. My role on the team was hardware systems architect.' },
            { h: 'From camera frame to turret aim' },
            { p: 'A camera captures the airspace. A custom computer-vision model finds each drone’s x and y position in the frame, and the positions appear on a 2D operator display. The coordinates go to a microcontroller, which drives the turret’s servos to follow the drone.' },
            { h: 'At the deadline the turret aimed itself but fired by hand' },
            { p: 'The prototype identified and tracked drones in real time on the display, and the launcher swivelled and aimed from the detection feed. Firing still needed a manual trigger.' },
            { h: 'LiDAR, acoustic detection and full autonomy are next' },
            { list: [
                'Add LiDAR for more accurate 3D tracking depth',
                'Make detection more reliable across lighting and backgrounds',
                'Detect the acoustic signature of a drone swarm against background noise',
                'Send telemetry straight to the turret so it runs fully autonomously'
            ] }
        ]
    },
    {
        slug: 'sim-cockpit',
        title: 'Sim racing cockpit',
        year: '2026',
        context: 'Personal project',
        when: '2026, prototype',
        outcome: 'I designed and built a sim racing cockpit sized to my own proportions, with the driving position modelled on a GT3 race car.',
        line: 'Wooden cockpit sized to my own body, with a GT3 driving position',
        hero: {
            src: 'images/Projects/Sim Cockpit/render.png',
            alt: 'CAD render of a wooden cockpit: a seat with a tall back, a wheel stand holding a steering wheel, and pedals on the base.',
            caption: 'CAD render with the wheel and pedals in place.',
            card: 'whole',
            size: 'wide',
            trim: true
        },
        legacy: { file: 'project-sim-cockpit.html', hash: '/archive/sim-cockpit' },
        body: [
            { p: 'I set the cockpit’s dimensions from my own proportions and modelled the driving position on a GT3 race car. It also had to be easy to manufacture and assemble, ergonomic and comfortable, and able to carry a Logitech G29 wheel, its pedals and a mounted monitor.' },
            { figure: {
                src: 'images/Projects/Sim Cockpit/build.jpg',
                alt: 'Photo of the built plywood cockpit in a corner of a room, with a Logitech wheel on the stand and a monitor behind it.',
                caption: 'The built frame in plywood, with the G29 wheel fitted.',
                temperature: -1500,
                exposure: 0.3
            } }
        ]
    },
    {
        slug: 'audio-monitor-stands',
        title: 'Audio monitor stands',
        year: '2024',
        context: 'Personal project',
        when: 'Summer 2024, 1 day',
        outcome: 'I designed and 3D-printed stands that put my audio monitors at ear height, in one day.',
        line: '3D-printed speaker stands in two halves, joined without fasteners',
        hero: {
            src: 'images/Projects/Speaker Stands/Real Image.png',
            alt: 'A white printed stand holding a black audio monitor.',
            caption: 'A printed stand in use.',
            card: 'whole'
        },
        legacy: { file: 'project-Speaker Stands.html', hash: '/archive/monitor-stands' },
        body: [
            { p: 'I roughly measured the height from my desk to my ears and set the stands so the centre of each woofer sits at that height. Each stand prints in two halves to cut down on support material, and the halves fit together without fasteners.' },
            { p: 'Basic stands cost more than I wanted to pay, so I designed my own.' },
            { figure: {
                src: 'images/Projects/Speaker Stands/Render.png',
                alt: 'CAD render of the white stand with a black monitor on top.',
                caption: 'CAD render of the stand and monitor.',
                trim: true
            } }
        ]
    },
    {
        slug: 'meeting-minutes',
        title: 'AI meeting minutes',
        year: '2026',
        context: 'Personal project',
        when: '2026, ongoing',
        outcome: 'I’m building a tool that records a meeting and writes the minutes, picking out decisions, action items and who owns them.',
        line: 'Turns meeting recordings into minutes with decisions and actions',
        hero: {
            src: 'images/Projects/AI Meet/HOME.png',
            alt: 'Dark app screen titled MeetNote AI, with fields for meeting title and attendees, an orange Start Recording button and an audio upload panel.',
            caption: 'Home screen: record live, or upload an audio file.',
            card: 'left',
            size: 'wide'
        },
        legacy: { file: 'project-meeting-minutes.html', hash: '/archive/meeting-minutes' },
        body: [
            { p: 'I built it so I could stop taking notes and writing up minutes myself. In an in-person meeting I start recording on a laptop on the table, or record on my phone and upload the audio afterwards. The tool transcribes the discussion, highlights key points, decisions and action items, and tracks next steps and their owners.' },
            { p: 'Next I plan to integrate it with Teams, Google Meet and Zoom, so virtual meetings are captured the same way.' }
        ]
    }
];
