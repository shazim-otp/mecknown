-- Tomson Electronics catalog snapshot. Prices are INR and include supplier tax.
-- Run against Mecknown's public.products table with an authorized database connection.
-- Serve the two /assets/products/ images from the storefront when applying this import.
begin;

lock table public.products in share row exclusive mode;

-- Replace known supplier photo URLs while preserving independently edited product rows.
update public.products
set img = '/assets/products/mpu-6050.webp'
where lower(btrim(name)) = 'mpu-6050 6-axis motion module'
  and split_part(img, '?', 1) = 'https://www.tomsonelectronics.com/cdn/shop/products/MPU_6050.png';

update public.products
set img = '/assets/products/aa-battery-holder.webp'
where lower(btrim(name)) = '4-aa battery holder with cover'
  and split_part(img, '?', 1) = 'https://www.tomsonelectronics.com/cdn/shop/products/TRF-07697.jpg';

with incoming(name, price, img, description) as (
  values
  ('ESP32 30-Pin USB-C Development Board', 475, 'https://www.tomsonelectronics.com/cdn/shop/files/30_Pin_TypeC_ESP32_Devboard.jpg?v=1765782672&width=480', 'ESP32 board with Wi-Fi, Bluetooth and a CP2102 USB-to-serial interface.'),
  ('400-Point Solderless Breadboard', 49, 'https://www.tomsonelectronics.com/cdn/shop/products/400_points_bread_board.png?v=1766061799&width=480', 'Compact 400-tie-point board for building temporary circuits.'),
  ('Male-to-Male Jumper Wires (40 Pack)', 62, 'https://www.tomsonelectronics.com/cdn/shop/products/Jumper_MM_40_Pin.png?v=1630749787&width=480', 'Forty detachable 21 cm jumper leads for breadboard connections.'),
  ('SG90 9 g Micro Servo', 99, 'https://www.tomsonelectronics.com/cdn/shop/products/SG90I.jpg?v=1765965735&width=480', 'Lightweight PWM-controlled servo for small moving mechanisms.'),
  ('DHT22 Temperature and Humidity Module', 119, 'https://www.tomsonelectronics.com/cdn/shop/products/DHT22_module.png?v=1765015424&width=480', 'Digital sensor module for measuring ambient temperature and humidity.'),
  ('MPU-6050 6-Axis Motion Module', 149, '/assets/products/mpu-6050.webp', 'Three-axis accelerometer and three-axis gyroscope on an I2C module.'),
  ('0.96-Inch 128x64 Blue OLED Module', 313, 'https://www.tomsonelectronics.com/cdn/shop/files/oled_6PIN_FRONT.webp?v=1752663222&width=480', 'Compact blue monochrome OLED for showing sensor readings and project status.'),
  ('100 RPM L-Shaped DC Gear Motor', 59, 'https://www.tomsonelectronics.com/cdn/shop/files/BO_MOTOR_1_ff43b07a-7486-4f1e-a090-16e5c2e51b3c.png?v=1736947150&width=480', 'Single-shaft BO gear motor for small robot drivetrains. Rated 3–6 V DC.'),
  ('Green Robot Wheel for BO1 and BO2 Motors', 16, 'https://www.tomsonelectronics.com/cdn/shop/files/BO1_BO2_Wheel_N063.jpg?v=1764591631&width=480', 'Green robot wheel with a hub for compatible BO1 and BO2 motor shafts. Sold individually.'),
  ('Mini Ball Caster Wheel', 49, 'https://www.tomsonelectronics.com/cdn/shop/files/MINI3PICarN20CasterRobotBallWheel_SmallRoboticsWheel.jpg?v=1773904683&width=480', 'Free-rolling ball caster for supporting small wheeled robots and line followers.'),
  ('DRV8833 Dual DC Motor Driver Module', 65, 'https://www.tomsonelectronics.com/cdn/shop/files/DRV8833_FrontView.jpg?v=1783428039&width=480', 'Dual H-bridge board for controlling two small brushed DC motors independently.'),
  ('BFD-1000 5-Channel Line Tracking Sensor', 189, 'https://www.tomsonelectronics.com/cdn/shop/files/bfd-1000-five-channel-infrared-tracking-module-tracing-sensor-1.jpg?v=1779854899&width=480', 'Five infrared channels for detecting a line beneath a moving robot.'),
  ('Momentary Push Button Module', 35, 'https://www.tomsonelectronics.com/cdn/shop/files/MICROSWITCHMODULE.jpg?v=1770293210&width=480', 'Three-pin momentary push button board for simple control inputs and contact sensing.'),
  ('4-AA Battery Holder with Cover', 49, '/assets/products/aa-battery-holder.webp', 'Enclosed four-cell AA battery holder with a slide switch and wire leads.'),
  ('Passive Buzzer Module', 49, 'https://www.tomsonelectronics.com/cdn/shop/files/PASSIVEBUZZERMODULE.webp?v=1766224519&width=480', 'Microcontroller-driven buzzer module for tones and audible status signals.')
)
insert into public.products (name, price, img, description)
select incoming.name, incoming.price, incoming.img, incoming.description
from incoming
where not exists (
  select 1
  from public.products as existing
  where lower(btrim(existing.name)) = lower(btrim(incoming.name))
)
returning name, price;

commit;
