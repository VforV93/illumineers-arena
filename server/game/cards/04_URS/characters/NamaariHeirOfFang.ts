import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageType, EventName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TWO-WEAPON FIGHTING During your turn, whenever this character deals damage to another character in a challenge, you may deal the same amount of damage to another chosen character.

export default class NamaariHeirOfFang extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_URS',
            internalName: 'namaari_heir of fang',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TWO-WEAPON FIGHTING] During your turn, whenever this character deals damage to another character in a challenge, you may deal the same amount of damage to another chosen character.',
            optional: true,
            when: {
                [EventName.OnDamageDealt]: (event, context) =>
                    event.type === DamageType.Challenge &&
                    event.card.isCharacter() &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.damageSource?.damageDealtBy?.includes(context.source) &&
                    event.amount > 0,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card, context) => card !== context.event.card,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.event.amount,
                })),
            },
        });
    }
}
