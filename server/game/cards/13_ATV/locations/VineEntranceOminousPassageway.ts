import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Root of Power\ The first time a Floodborn character moves here each turn, you may deal 1 damage to chosen character.

export default class VineEntranceOminousPassageway extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '207_ATV',
            internalName: 'vine entrance_ominous passageway',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[Root of Power] The first time a Floodborn character moves here each turn, you may deal 1 damage to chosen character.',
            limit: this.game.abilityLimit.perRound(1),
            optional: true,
            when: {
                onCharacterMovesToLocation: (event, context) =>
                    event.toLocation === context.source &&
                    event.fromCharacter.isCharacter() &&
                    event.fromCharacter.hasSomeSubtype(Subtype.Floodborn),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
