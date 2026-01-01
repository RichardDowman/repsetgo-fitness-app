/**
 * Format snake_case or camelCase tags to readable Title Case
 * Examples:
 * - full_body → Full Body
 * - strength_pr → Strength PR  
 * - weight_loss → Weight Loss
 * - muscle_gain → Muscle Gain
 */
export const formatTag = (tag: string): string => {
  if (!tag) return '';
  
  return tag
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

/**
 * Format an array of tags
 */
export const formatTags = (tags: string[]): string[] => {
  return tags.map(formatTag);
};
