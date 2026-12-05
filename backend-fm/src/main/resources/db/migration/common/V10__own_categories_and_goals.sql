ALTER TABLE category ADD COLUMN user_id UUID REFERENCES app_user(id);
ALTER TABLE category ADD COLUMN daily_goal_minutes INTEGER;
ALTER TABLE category ADD CONSTRAINT category_goal_range
    CHECK (daily_goal_minutes IS NULL OR daily_goal_minutes BETWEEN 1 AND 1440);
ALTER TABLE category ADD CONSTRAINT category_own_goal
    CHECK (user_id IS NULL OR daily_goal_minutes IS NOT NULL);
CREATE INDEX category_owner ON category(user_id);
