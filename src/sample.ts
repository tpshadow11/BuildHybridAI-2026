// A realistic sample log so judges can try LogLens without their own robot.
export const SAMPLE_LOG = `[INFO] [1732840012.101] [launch]: All log files can be found below /home/robot/.ros/log/2026-11-28-22-06-52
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
