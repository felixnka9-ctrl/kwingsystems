<?php
namespace App\Http\Controllers\Admin;
use App\Http\Controllers\Controller; use App\Models\Enquiry; use App\Services\FileUploadService; use App\Services\NotificationService; use Illuminate\Http\Request; use Inertia\Inertia;
class AdminEnquiryController extends Controller
{
    public function index(Request $request) { $filter=$request->string('filter')->toString(); return Inertia::render('Admin/Messages/Index',['messages'=>Enquiry::with('replies')->when($filter==='unread',fn($q)=>$q->where('read',false))->when($filter==='replied',fn($q)=>$q->where('replied',true))->latest('created_at')->paginate(20)->withQueryString(),'filter'=>$filter]); }
    public function show(Enquiry $enquiry) { $enquiry->update(['read'=>true]); return Inertia::render('Admin/Messages/Show',['message'=>$enquiry->load('replies')]); }
    public function update(Request $request, Enquiry $enquiry) { $enquiry->update($request->validate(['read'=>'boolean','replied'=>'boolean','custom_email'=>'nullable|email'])); return back()->with('success','Message updated.'); }
    public function reply(Request $request, Enquiry $enquiry, NotificationService $notifications, FileUploadService $uploads) { $data=$request->validate(['message'=>'required|string','sent_from'=>'required|email','attachment'=>'nullable|file|max:10240']); $attachment=$uploads->store($request->file('attachment'),'messages/attachments'); $reply=$enquiry->replies()->create(['message'=>$data['message'],'sent_to'=>$enquiry->custom_email ?: $enquiry->email,'sent_from'=>$data['sent_from'],'attachment_url'=>$attachment['url']??null,'attachment_name'=>$attachment['name']??null]); $notifications->enquiryReply($enquiry,$data['message'],$data['sent_from']); $enquiry->update(['read'=>true,'replied'=>true]); return back()->with('success','Reply sent.'); }
    public function destroy(Enquiry $enquiry) { $enquiry->delete(); return redirect()->route('admin.messages.index')->with('success','Message deleted.'); }
}
