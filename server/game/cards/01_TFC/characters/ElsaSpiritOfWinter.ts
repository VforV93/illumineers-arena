import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ElsaSpiritOfWinter extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '42_TFC',
            internalName: 'elsa_spirit of winter'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DEEP FREEZE] When you play this character, exert up to 2 chosen characters. They can\'t ready at the start of their next turn.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'They can\'t ready at the start of their next turn.',
                thenCondition: () => ifYouDoContext.target.length > 0,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn(
                    (context) => ({
                        target: ifYouDoContext.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                        })
                    })
                )
            })

        });
    }
}