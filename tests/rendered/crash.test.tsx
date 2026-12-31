import { fireEvent, render, screen } from '@testing-library/react';

import { CrashMessage } from '@/components/CrashMessage';
import { LOCALE_COOKIE } from '@/lib/i18n/locales';

afterEach(() => {
    document.cookie = `${LOCALE_COOKIE}=; max-age=0`;
});

it('is Bulgarian when nobody chose a language, whatever the page and the browser say', () => {
    document.documentElement.lang = 'en';
    render(<CrashMessage digest="123" reset={() => undefined} />);
    expect(screen.getByRole('heading')).toHaveTextContent('Нещо се обърка');
    expect(screen.getByText(/Номер на грешката: 123/)).toBeInTheDocument();
});

it('is English for a person who chose English, and offers to try again', () => {
    document.cookie = `${LOCALE_COOKIE}=en`;
    const reset = jest.fn();
    render(<CrashMessage reset={reset} />);
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledTimes(1);
});
