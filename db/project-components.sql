begin;
lock table public.products in share row exclusive mode;
with incoming(name, price, img, description) as (values
  ('ESP32-S3 N16R8 USB-C Development Board', 525, 'https://ebhoot.com/cdn/shop/files/esp32s3-microusb.png?v=1780917688&width=480', 'ESP32-S3 board with 16 MB flash and 8 MB PSRAM for compatible XiaoZhi AI builds.'),
  ('INMP441 I2S MEMS Microphone Module', 199, 'https://www.tomsonelectronics.com/cdn/shop/files/INMP441-MEMS-High-Precision-Omnidirectional-Microphone-Module-I2S.webp?v=1773138938&width=480', 'Digital microphone module for voice input in XiaoZhi AI and ESP32 audio projects.'),
  ('MAX98357 I2S Class-D Amplifier Module', 179, 'https://www.tomsonelectronics.com/cdn/shop/files/max_98357.jpg?v=1752662237&width=480', 'I2S amplifier module for speaker output in XiaoZhi AI and other embedded audio projects.'),
  ('0.96-Inch 4-Pin I2C Blue OLED', 179, 'https://www.tomsonelectronics.com/cdn/shop/products/OLEDDisplay128x64TomsonElectronics-2.jpg?v=1614839371&width=480', '128×64 I2C OLED for compatible XiaoZhi AI and Arduino status displays.'),
  ('Arduino Nano Compatible USB-C Board (Soldered Headers)', 249, 'https://www.tomsonelectronics.com/cdn/shop/files/Arduino_Nano_CH340_Clone_Type-C_Pre-Soldered_Pins.jpg?v=1784367399&width=480', 'ATmega328P and CH340 board for Arduino obstacle-avoiding cars and line followers.'),
  ('HC-SR04 Ultrasonic Sensor Mount', 14, 'https://ebhoot.com/cdn/shop/files/ultrasonic_sensor.png?v=1779695439&width=480', 'Mounting bracket for an HC-SR04 distance sensor on an obstacle-avoiding car. Sensor sold separately.'),
  ('L298N Dual Motor Driver Module', 149, 'https://www.tomsonelectronics.com/cdn/shop/files/L298_Motor_Driver_for_Arduino.jpg?v=1736423253&width=480', 'Dual H-bridge board for controlling the two drive motors on an Arduino robot car.'),
  ('2WD Robot Car Chassis Kit', 339, 'https://www.tomsonelectronics.com/cdn/shop/products/3-wheel-robot-smart-car-chassis-kit.jpg?v=1608542016&width=480', 'Two-wheel chassis kit for Arduino obstacle-avoiding cars and line followers. Controller and sensors are separate.'),
  ('TCRT5000 Single-Channel Line Tracking Module', 44, 'https://www.tomsonelectronics.com/cdn/shop/files/TCRT_TOMSONELECTRONICS.jpg?v=1747467935&width=480', 'Single-channel reflective infrared module for an Arduino line follower.'),
  ('Male-to-Female Jumper Wires (40 Pack)', 69, 'https://www.tomsonelectronics.com/cdn/shop/products/Jumper_MF_40_Pin.jpg?v=1630751454&width=480', 'Detachable jumper leads for connecting headers to a breadboard or controller.'),
  ('MB-102 830-Point Solderless Breadboard', 89, 'https://www.tomsonelectronics.com/cdn/shop/products/MB-102_2.png?v=1765620594&width=480', 'Full-size solderless work area for XiaoZhi AI, Arduino and sensor projects.'),
  ('LM2596 Adjustable DC Buck Converter', 69, 'https://www.tomsonelectronics.com/cdn/shop/products/2596.png?v=1747748382&width=480', 'Adjustable step-down regulator for powering low-voltage robotics circuits.'),
  ('MG90S Metal Gear Micro Servo', 149, 'https://www.tomsonelectronics.com/cdn/shop/products/mg90s-micro-servo-motor.jpg?v=1597168670&width=480', 'Micro servo with metal gears for sensor mounts and small mechanisms.'),
  ('USB-A to USB-C Data Cable', 70, 'https://www.tomsonelectronics.com/cdn/shop/files/TYPECCABLEFRONTECH.jpg?v=1770797999&width=480', 'USB data cable for programming and powering compatible USB-C development boards.'),
  ('KCD-1 SPST Rocker Switch', 10, 'https://www.tomsonelectronics.com/cdn/shop/files/SWITCHKCD-1-RS-12NO.533.jpg?v=1771835476&width=480', 'Compact on/off rocker switch for project enclosures and robot power controls.'),
  ('6×6×8 mm Tactile Push Button', 5, 'https://www.tomsonelectronics.com/cdn/shop/files/6x6x8mmMicroswitch.jpg?v=1784200361&width=480', 'Four-pin momentary button for reset and control inputs on breadboards.'),
  ('4 Ohm 3 W Mini Speaker (40 mm)', 79, 'https://roboman.in/wp-content/uploads/2022/09/16.webp', 'Compact 4-ohm speaker for the MAX98357 amplifier in XiaoZhi AI voice projects. Ask about availability.')
)
insert into public.products(name, price, img, description)
select a.name,a.price,a.img,a.description from incoming a
where not exists(select 1 from public.products p where lower(btrim(p.name))=lower(btrim(a.name)));
commit;
