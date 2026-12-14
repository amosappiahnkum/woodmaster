<?php

namespace App\Notifications\hr;

use Carbon\Carbon;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class LeaveStatusHrNotification extends Notification implements ShouldQueue
{
    use Queueable;

    private $data;

    /**
     * Create a new notification instance.
     *
     * @return void
     */
    public function __construct($data)
    {
        $this->data = $data;
    }

    /**
     * Get the notification's delivery channels.
     *
     * @param  mixed  $notifiable
     * @return array
     */
    public function via($notifiable)
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     *
     * @param  mixed  $notifiable
     * @return \Illuminate\Notifications\Messages\MailMessage
     */
    public function toMail($notifiable)
    {
        $status = strtoupper($this->data['leaveStatus']);

        return (new MailMessage)
            ->greeting('Dear ' . $this->data['hr'] . ',')
            ->subject('Leave Request Notification')
            ->line($this->data['supervisor']. ' '. $status . ' a leave request for '. $this->data['employee'].' on '.
                Carbon::parse($this->data['date'])->format('D, M d Y') .' and it\'s pending approval.')
            ->action('Review Request', config('app.frontend_url'));
    }

    /**
     * Get the array representation of the notification.
     *
     * @param  mixed  $notifiable
     * @return array
     */
    public function toArray($notifiable)
    {
        return [
            //
        ];
    }
}
