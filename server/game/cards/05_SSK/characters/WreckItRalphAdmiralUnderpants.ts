// rules_text: I'VE GOT THE COOLEST FRIEND When you play this character, return a character card from your discard to your hand. If that card is a Princess character card, gain 2 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class WreckItRalphAdmiralUnderpants extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '21_SSK',
            internalName: 'wreck-it ralph_admiral underpants',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I\'VE GOT THE COOLEST FRIEND] When you play this character, return a character card from your discard to your hand. If that card is a Princess character card, gain 2 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'If that card is a Princess character card, gain 2 lore.',
                immediateEffect: AbilityHelper.immediateEffects.conditional(() => ({
                    condition: () => ifYouDoContext.target.isCharacter() && ifYouDoContext.target.hasSomeSubtype(Subtype.Princess),
                    onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other }),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                })),
            }),
        });
    }
}
