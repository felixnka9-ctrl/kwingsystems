<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\Project;
use App\Services\FeatureModules;
use App\Support\DbSafe;
use Illuminate\Http\Response;

class SitemapController extends Controller
{
    public function index(): Response
    {
        $urls = DbSafe::call(function () {
            $urls = collect(['/', '/about', '/services', '/projects', '/process', '/design-build', '/team', '/contact', '/insights']);

            if (FeatureModules::enabled('careers')) {
                $urls->push('/career');
            }

            if (FeatureModules::enabled('diaspora')) {
                $urls->push('/diaspora');
            }

            return $urls
                ->merge(Project::pluck('id')->map(fn ($id) => '/projects/'.$id))
                ->merge(Post::pluck('slug')->map(fn ($slug) => '/insights/'.$slug))
                ->all();
        }, ['/']);

        return response()->view('sitemap', ['urls' => $urls])->header('Content-Type', 'application/xml');
    }
}
