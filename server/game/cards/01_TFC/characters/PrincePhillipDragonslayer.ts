import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer } from '../../../core/Constants';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: HEROISM When this character challenges and is banished, you may banish the challenged character.
// flavor_text: The road to true love may be barred by still many more dangers, which you alone will have to face. —Flora

export default class PrincePhillipDragonslayer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_TFC',
            internalName: 'prince phillip_dragonslayer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[HEROISM] When this character challenges and is banished, you may banish the challenged character.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    event.defeatSource.attack.attacker === context.source &&
                    event.defeatSource.attack.targets[0] !== undefined,
            },
            immediateEffect: AbilityHelper.immediateEffects.optional({
                title: 'Banish the challenged character?',
                playerChoosingOptional: RelativePlayer.Self,
                innerSystem: AbilityHelper.immediateEffects.defeat((context) => ({
                    target: context.event.defeatSource.attack.targets[0]
                }))
            }),
        });
    }
}
