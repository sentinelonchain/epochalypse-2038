-- Epochalypse experiment C: MySQL TIMESTAMP column at the 2038 boundary.
-- Run in a disposable local instance only. Never production.
SELECT VERSION() AS version;
SET SESSION time_zone = '+00:00';
SET SESSION sql_mode = 'STRICT_ALL_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION';
SELECT @@session.time_zone AS tz, @@session.sql_mode AS sql_mode;
CREATE DATABASE epoch_test;
USE epoch_test;
CREATE TABLE t (id INT PRIMARY KEY, ts TIMESTAMP NULL, dt DATETIME NULL);
-- last representable second
INSERT INTO t VALUES (1, '2038-01-19 03:14:07', '2038-01-19 03:14:07');
-- one second later: TIMESTAMP column
INSERT INTO t VALUES (2, '2038-01-19 03:14:08', NULL);
-- one second later: DATETIME column (no epoch storage)
INSERT INTO t VALUES (3, NULL, '2038-01-19 03:14:08');
SELECT id, ts, dt, UNIX_TIMESTAMP(ts) AS ts_epoch FROM t ORDER BY id;
-- functions (not columns) on a 64-bit build
SELECT UNIX_TIMESTAMP('2038-01-19 03:14:08') AS unix_ts_fn, FROM_UNIXTIME(2147483648) AS from_unixtime_fn;
DROP DATABASE epoch_test;
