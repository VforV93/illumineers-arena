import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Action Figure\ When you play this character, choose one of the following. If you have another Toy character in play, choose both instead: • You may return an action card with cost 2 or less from your discard to your hand. • You may play an action with cost 2 or less for free.

export default class BuzzLightyearProvidingCover extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '77_ATV',
            internalName: 'buzz lightyear_providing cover',
        };
    }
}
