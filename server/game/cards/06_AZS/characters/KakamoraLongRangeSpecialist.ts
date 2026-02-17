import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: A LITTLE HELP When you play this character, if you have another Pirate character in play, you may deal 1 damage to chosen character or location.
// flavor_text: They're very good at making trouble. —Maui

export default class KakamoraLongRangeSpecialist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '171_AZS',
            internalName: 'kakamora_long-range specialist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A LITTLE HELP] When you play this character, if you have another Pirate character in play, you may deal 1 damage to chosen character or location.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.player.getPlayCharacters().some(
                    (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Pirate) && card.uuid !== context.source.uuid
                ),
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    canChooseNoCards: true,
                    cardTypeFilter: [CardType.Character, CardType.Location],
                    zoneFilter: WildcardZoneName.AnyPlay,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 })
                }),
                onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
            })
        });
    }
}
