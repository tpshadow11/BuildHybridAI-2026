// Sample logs so anyone can try LogLens in one click, no robot needed.
const AUV_LOG = `[INFO] [1732840012.101] [launch]: All log files can be found below /home/robot/.ros/log/2026-11-28-22-06-52
[INFO] [1732840012.204] [launch]: Default logging verbosity is set to INFO
[INFO] [1732840012.511] [imu_driver-1]: process started with pid [4121]
[INFO] [1732840012.513] [dvl_driver-2]: process started with pid [4122]
[INFO] [1732840012.515] [depth_sensor-3]: process started with pid [4123]
[INFO] [1732840012.519] [state_estimator-4]: process started with pid [4124]
[INFO] [1732840012.522] [controller-5]: process started with pid [4125]
[INFO] [1732840012.530] [thruster_manager-6]: process started with pid [4126]
[imu_driver-1] [INFO] [1732840012.902] [imu_driver]: Opening serial port /dev/ttyUSB0 at 921600 baud
[dvl_driver-2] [INFO] [1732840013.010] [dvl_driver]: Connecting to DVL at 192.168.1.42:16171
[depth_sensor-3] [INFO] [1732840013.044] [depth_sensor]: Bar30 sensor initialized on I2C bus 1
[imu_driver-1] [INFO] [1732840013.120] [imu_driver]: IMU streaming at 200 Hz
[dvl_driver-2] [WARN] [1732840015.011] [dvl_driver]: No bottom lock yet, retrying (1/5)
[state_estimator-4] [INFO] [1732840015.300] [ekf_filter_node]: Waiting for /dvl/twist and /imu/data
[dvl_driver-2] [WARN] [1732840017.012] [dvl_driver]: No bottom lock yet, retrying (2/5)
[controller-5] [INFO] [1732840017.500] [depth_controller]: PID gains loaded kp=4.0 ki=0.2 kd=1.1
[dvl_driver-2] [INFO] [1732840018.900] [dvl_driver]: Bottom lock acquired
[state_estimator-4] [INFO] [1732840019.002] [ekf_filter_node]: Filter initialized
[imu_driver-1] [WARN] [1732840031.877] [imu_driver]: Serial read returned 0 bytes
[imu_driver-1] [WARN] [1732840031.882] [imu_driver]: Serial read returned 0 bytes
[imu_driver-1] [ERROR] [1732840032.003] [imu_driver]: Serial port /dev/ttyUSB0 disconnected: Input/output error
[state_estimator-4] [WARN] [1732840032.250] [ekf_filter_node]: Message from /imu/data is stale (0.37 s old), dropping
[state_estimator-4] [WARN] [1732840032.500] [ekf_filter_node]: Message from /imu/data is stale (0.62 s old), dropping
[state_estimator-4] [ERROR] [1732840033.004] [ekf_filter_node]: No IMU data for 1.0 s, orientation covariance exceeded threshold
[controller-5] [WARN] [1732840033.020] [depth_controller]: Odometry stale, holding last setpoint
[controller-5] [ERROR] [1732840033.512] [heading_controller]: Heading estimate NaN, integrator wind-up detected
[thruster_manager-6] [WARN] [1732840033.530] [thruster_manager]: Thruster 3 command saturated at 1.00
[thruster_manager-6] [WARN] [1732840033.531] [thruster_manager]: Thruster 4 command saturated at -1.00
[controller-5] [FATAL] [1732840034.010] [mission_executive]: Safety monitor triggered: yaw rate 2.9 rad/s exceeds limit 1.5 rad/s, killing thrusters
[thruster_manager-6] [INFO] [1732840034.020] [thruster_manager]: All thrusters disabled
[imu_driver-1] [ERROR] [1732840034.400] [imu_driver]: Failed to reopen /dev/ttyUSB0: No such file or directory
[INFO] [1732840034.900] [imu_driver-1]: process has died [pid 4121, exit code 1]
[dmesg] [1732840031.871] usb 1-1.3: USB disconnect, device number 7
[dmesg] [1732840031.872] cp210x ttyUSB0: cp210x converter now disconnected from ttyUSB0`;


const PYTHON_LOG = `$ python train.py --epochs 20 --data ./data/images
2026-11-29 18:02:11 INFO  Loading dataset from ./data/images
2026-11-29 18:02:14 INFO  Found 12,480 images in 10 classes
2026-11-29 18:02:15 WARNING  CUDA not available, falling back to CPU (training will be slow)
2026-11-29 18:02:15 INFO  Building model resnet18 (pretrained=True)
2026-11-29 18:02:21 INFO  Epoch 1/20 started
2026-11-29 18:09:47 INFO  Epoch 1/20 loss=1.842 acc=0.41
2026-11-29 18:09:48 INFO  Saving checkpoint to ./checkpoints/epoch_1.pt
Traceback (most recent call last):
  File "/home/sam/project/train.py", line 142, in <module>
    main()
  File "/home/sam/project/train.py", line 131, in main
    save_checkpoint(model, optimizer, epoch, args.ckpt_dir)
  File "/home/sam/project/utils.py", line 58, in save_checkpoint
    torch.save(state, os.path.join(ckpt_dir, f"epoch_{epoch}.pt"))
  File "/usr/lib/python3.12/site-packages/torch/serialization.py", line 651, in save
    with _open_zipfile_writer(f) as opened_zipfile:
FileNotFoundError: [Errno 2] No such file or directory: './checkpoints/epoch_1.pt'
2026-11-29 18:09:48 ERROR  Training failed after 1 epoch (7m 33s)`;

const WEB_BUILD_LOG = `> my-portfolio@1.0.0 build
> next build

   Next.js 16.2.1
   Creating an optimized production build ...
 ✓ Compiled successfully
   Linting and checking validity of types ...
warning: React Hook useEffect has a missing dependency: 'fetchPosts'. (react-hooks/exhaustive-deps)  ./app/blog/page.tsx:22:6
Failed to compile.

./app/contact/page.tsx:41:17
Type error: Property 'emial' does not exist on type 'FormData'. Did you mean 'email'?

  39 |   const onSubmit = async (data: FormData) => {
  40 |     await sendMessage({
> 41 |       from: data.emial,
     |                  ^
  42 |       body: data.message,
  43 |     });

Next.js build worker exited with code: 1 and signal: null
npm ERR! code ELIFECYCLE
npm ERR! errno 1
npm ERR! my-portfolio@1.0.0 build: \`next build\`
npm ERR! Exit status 1`;

const ANDROID_LOG = `11-29 18:21:03.114  8123  8123 I ActivityManager: Start proc 8123:com.example.habits/u0a231 for activity
11-29 18:21:03.402  8123  8123 D HabitsApp: onCreate MainActivity
11-29 18:21:03.655  8123  8140 I Room    : Opening database habits.db (version 3)
11-29 18:21:03.701  8123  8140 W Room    : Database version changed from 2 to 3 but no migration was provided
11-29 18:21:03.702  8123  8140 E AndroidRuntime: FATAL EXCEPTION: arch_disk_io_0
11-29 18:21:03.702  8123  8140 E AndroidRuntime: Process: com.example.habits, PID: 8123
11-29 18:21:03.702  8123  8140 E AndroidRuntime: java.lang.IllegalStateException: A migration from 2 to 3 was required but not found. Please provide the necessary Migration path via RoomDatabase.Builder.addMigration(...) or allow for destructive migrations via fallbackToDestructiveMigration().
11-29 18:21:03.702  8123  8140 E AndroidRuntime: 	at androidx.room.RoomOpenHelper.onUpgrade(RoomOpenHelper.kt:117)
11-29 18:21:03.702  8123  8140 E AndroidRuntime: 	at com.example.habits.data.HabitRepository.loadAll(HabitRepository.kt:34)
11-29 18:21:03.702  8123  8140 E AndroidRuntime: 	at com.example.habits.ui.MainViewModel$load$1.invokeSuspend(MainViewModel.kt:27)
11-29 18:21:03.731  1502  1690 W ActivityTaskManager:   Force finishing activity com.example.habits/.MainActivity
11-29 18:21:03.890  1502  1525 I ActivityManager: Process com.example.habits (pid 8123) has died: fg  TOP`;

// The "noisy" case from a critical review: 180 harmless warnings bury the
// real failure at the very end. LogLens must still find lines 182 and 183.
const NOISY_LOG = [
  '[INFO] [1733000100.000] [launch]: Starting mission "pier_survey_03" on auv-2',
  ...Array.from({ length: 180 }, (_, i) =>
    `[rviz2-7] [WARN] [${(1733000100.1 + i * 0.05).toFixed(3)}] [rviz2]: Theme "dark-hc" missing icon "${['panel', 'grid', 'axes', 'tf'][i % 4]}.svg", using default`),
  '[mission_executive-5] [ERROR] [1733000109.140] [mission_executive]: Route file not found: /home/auv/missions/pier_survey_03/route.yaml',
  '[mission_executive-5] [FATAL] [1733000109.141] [mission_executive]: Cannot load route for "pier_survey_03", cancelling mission and surfacing',
].join('\n');

// Where the first clue is a WARNING, not the first ERROR (from a second review).
const CAMERA_LOG = `[camera_driver-1] [INFO] [1733001200.000] [camera_driver]: Streaming /camera/image_raw at 10 Hz
[perception-2] [WARN] [1733001201.900] [perception]: Frame 101 is 1800 ms old (budget 100 ms)
[perception-2] [WARN] [1733001201.901] [perception]: Dropping stale frame 101
[planner-3] [ERROR] [1733001202.400] [planner]: No pose estimate for 500 ms, cannot plan
[controller-4] [WARN] [1733001202.410] [controller]: Planner timeout, commanding safe stop
[controller-4] [INFO] [1733001202.900] [controller]: Vehicle stopped safely, holding position`;

// Full-stack: two sources pasted together, linked by request ID r17.
const FULLSTACK_LOG = `browser | 12:04:31.102 [info] POST /api/orders started (request r17)
api     | 12:04:31.110 INFO  [r17] POST /orders user=u_482 items=3
api     | 12:04:31.115 INFO  [r17] Acquiring DB connection (pool: 20/20 in use, 14 waiting)
db      | 12:04:33.900 WARN  autovacuum running on table "events" longer than 2s
api     | 12:04:36.116 ERROR [r17] TimeoutError: could not acquire DB connection within 5000 ms
api     | 12:04:36.117 ERROR [r17] Returning 500 Internal Server Error
browser | 12:04:36.140 [error] POST /api/orders failed: 500 (request r17)
browser | 12:04:36.141 [error] Uncaught (in promise) Error: Checkout failed. Please try again.`;

export const SAMPLES: { id: string; label: string; log: string }[] = [
  { id: 'robot', label: 'Robot (AUV) field-test failure', log: AUV_LOG },
  { id: 'noisy', label: 'Robot mission: 183 noisy lines', log: NOISY_LOG },
  { id: 'camera', label: 'Robot: stale camera frame, safe stop', log: CAMERA_LOG },
  { id: 'fullstack', label: 'Full-stack: checkout returns 500', log: FULLSTACK_LOG },
  { id: 'python', label: 'Python crash', log: PYTHON_LOG },
  { id: 'web', label: 'Website build error', log: WEB_BUILD_LOG },
  { id: 'android', label: 'Phone app crash', log: ANDROID_LOG },
];
