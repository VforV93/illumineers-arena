// rules_text: MOUNTAIN DEFENSE During your turn, the first time you move a character here, you may deal 1 damage to chosen character. If the moved character is a Knight, deal 2 damage instead.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, Subtype, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class SevenDwarfsMineSecureFortress extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '204_SSK',
            internalName: 'seven dwarfs\' mine_secure fortress',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[MOUNTAIN DEFENSE] During your turn, the first time you move a character here, you may deal 1 damage to chosen character. If the moved character is a Knight, deal 2 damage instead.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    event.toLocation === context.source &&
                    event.player === context.source.owner
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                    amount: context.event.fromCharacter?.hasSomeSubtype(Subtype.Knight) ? 2 : 1
                }))
            }
        });
    }
}
