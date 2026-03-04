// rules_text: STRONGER TOGETHER When you play this character, if you have another Knight character in play, you may deal 1 damage to chosen character or location.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DopeyKnightApprentice extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '181_SSK',
            internalName: 'dopey_knight apprentice',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[STRONGER TOGETHER] When you play this character, if you have another Knight character in play, you may deal 1 damage to chosen character or location.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters().some((c) => c !== context.source && c.hasSomeSubtype(Subtype.Knight)),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    canChooseNoCards: true,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            }))
        });
    }
}
