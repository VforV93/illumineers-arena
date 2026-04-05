import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS GOING TO BE GOOD Whenever you play a song, you may put the top card of your deck into your inkwell facedown and exerted.
export default class MamaOdieMysticalMaven extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '151_INK',
            internalName: 'mama odie_mystical maven',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THIS GOING TO BE GOOD] Whenever you play a song, you may put the top card of your deck into your inkwell facedown and exerted.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong(),
            },
            immediateEffect: AbilityHelper.immediateEffects.optional({
                title: 'Put the top card of your deck into your inkwell facedown and exerted?',
                playerChoosingOptional: RelativePlayer.Self,
                innerSystem: AbilityHelper.immediateEffects.inkCard((ctx) => ({
                    target: ctx.player.getTopCardOfDeck(),
                })),
            }),
        });
    }
}
