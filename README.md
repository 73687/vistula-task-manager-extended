# Vistula Task Manager Extended

**Student ID:** 73687  
**Course:** Team Project – IT  
**Live Application:** https://73687.github.io/vistula-task-manager-extended/  
**Statistics Page:** https://73687.github.io/vistula-task-manager-extended/statistics.html  
**Application Info:** https://73687.github.io/vistula-task-manager-extended/info.json  

## Description
Extended web-based Task Manager built with HTML, CSS, and JavaScript, hosted on GitHub Pages, and backed by a relational PostgreSQL database in Supabase accessed via the Supabase REST API.

## Database Structure

### Table: `categories`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT` | Primary key, auto-generated |
| `name` | `TEXT` | Category name (required) |

### Table: `tasks`
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | `BIGINT` | Primary key, auto-generated |
| `title` | `TEXT` | Task title (required) |
| `description` | `TEXT` | Optional task description |
| `completed` | `BOOLEAN` | Completion status (`false` by default) |
| `category_id` | `BIGINT` | Foreign key referencing `categories.id` |

### Relationship Between Tasks and Categories
The database implements a **one-to-many (`1:N`)** relationship between `categories` and `tasks` using the foreign key `tasks.category_id -> categories.id`. One category can contain multiple tasks, while each task belongs to a single category (or `NULL` if uncategorized).

## Example Supabase REST API Requests

### Retrieve all categories
```bash
curl -X GET "[https://usljebhkqlevpsubhtau.supabase.co/rest/v1/categories?select=](https://usljebhkqlevpsubhtau.supabase.co/rest/v1/categories?select=)*" \
  -H "apikey: YOUR_SUPABASE_ANON_KEY"
