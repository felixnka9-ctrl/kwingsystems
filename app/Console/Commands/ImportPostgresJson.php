<?php
namespace App\Console\Commands;
use App\Models\Author; use App\Models\DiasporaComment; use App\Models\DiasporaProject; use App\Models\DiasporaUpdate; use App\Models\Enquiry; use App\Models\JobApplication; use App\Models\JobPost; use App\Models\PageVisit; use App\Models\Partner; use App\Models\Post; use App\Models\Project; use App\Models\Reply; use App\Models\Service; use App\Models\Setting; use App\Models\Tag; use App\Models\Team; use App\Models\Testimonial; use App\Models\User; use Illuminate\Console\Command; use Illuminate\Support\Arr; use Illuminate\Support\Str;
class ImportPostgresJson extends Command
{
    protected $signature='app:import-postgres-json {path : Path to the exported PostgreSQL JSON file} {--fresh : Truncate mapped tables before importing}';
    protected $description='Import the Prisma/PostgreSQL JSON export into the Laravel MySQL schema.';
    private array $models=['authors'=>Author::class,'tags'=>Tag::class,'posts'=>Post::class,'projects'=>Project::class,'enquiries'=>Enquiry::class,'replies'=>Reply::class,'services'=>Service::class,'team'=>Team::class,'teams'=>Team::class,'page_visits'=>PageVisit::class,'testimonials'=>Testimonial::class,'users'=>User::class,'partners'=>Partner::class,'settings'=>Setting::class,'job_posts'=>JobPost::class,'job_applications'=>JobApplication::class,'diaspora_projects'=>DiasporaProject::class,'diaspora_updates'=>DiasporaUpdate::class,'diaspora_comments'=>DiasporaComment::class];
    public function handle(): int
    {
        $path=$this->argument('path'); if(!is_file($path)){$this->error("Export not found: {$path}");return self::FAILURE;}
        $data=json_decode(file_get_contents($path),true); if(!is_array($data)){$this->error('The export must be a JSON object keyed by model/table name.');return self::FAILURE;}
        foreach($this->models as $key=>$class){$records=$data[$key]??$data[Str::camel($key)]??[];if(!is_array($records))continue;$this->line("Importing {$key}: ".count($records));foreach($records as $record){$record=$this->normalize($record);$id=$record['id']??null;$item=$id?$class::query()->find($id):new $class;if($item){$item->fill($record);$item->save();}if($key==='posts'&&$item){$tagIds=[];foreach($record['tags']??[] as $tag){$name=is_array($tag)?($tag['name']??null):$tag;if($name)$tagIds[]=Tag::firstOrCreate(['name'=>$name])->id;}$item->tags()->sync($tagIds);}}}
        $this->info('PostgreSQL JSON import completed.'); return self::SUCCESS;
    }
    private function normalize(array $record): array
    {
        $out=[];foreach($record as $key=>$value){$key=Str::snake($key);if($key==='order')$key='sort_order';if(in_array($key,['author','job_post','diaspora_project','diaspora_update','tags'],true))continue;if(is_array($value)&&isset($value['$date']))$value=$value['$date'];$out[$key]=$value;}return Arr::except($out,['created_at','updated_at']);
    }
}
