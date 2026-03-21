import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { RelativePlayer } from '../../../core/Constants';

// rules_text: Ward NO TOUCHY! When this character is challenged and banished, you may banish the challenging character.
export default class KuzcoTemperamentalEmperor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '84_TFC',
            internalName: 'kuzco_temperamental emperor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NO TOUCHY!] When this character is challenged and banished, you may banish the challenging character.',
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack &&
                    !!DefeatCardSystem.defeatSourceCard(event),
            },
            immediateEffect: AbilityHelper.immediateEffects.optional({
                title: 'Banish the challenging character?',
                playerChoosingOptional: RelativePlayer.Self,
                innerSystem: AbilityHelper.immediateEffects.defeat((context) => ({
                    target: DefeatCardSystem.defeatSourceCard(context.event)
                }))
            }),
        });
    }
}
