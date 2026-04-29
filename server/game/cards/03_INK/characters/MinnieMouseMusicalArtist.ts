import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Singer 3 (This character counts as cost 3 to sing songs.) ENTOURAGE Whenever you play a character with Bodyguard, you may remove up to 2 damage from chosen character.
// flavor_text: Her musical talents are off the charts!

export default class MinnieMouseMusicalArtist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '9_INK',
            internalName: 'minnie mouse_musical artist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ENTOURAGE] Whenever you play a character with Bodyguard, you may remove up to 2 damage from chosen character.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeKeyword(KeywordName.Bodyguard),
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({
                    target: context.target,
                    amount: 2,
                    isRemoving: true,
                })),
            },
        });
    }
}
